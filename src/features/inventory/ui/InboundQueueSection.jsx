import { useState } from "react";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import { getTransferStatusLabel } from "@/shared/lib/operationalStatusLabels";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import { formatDateTime } from "@/shared/lib/formatters";
import Modal from "@/shared/ui/overlay/Modal";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const ISSUE_TYPES = [
  ["MISSING_ITEMS", "Thiếu hàng"],
  ["WRONG_ITEMS", "Sai sản phẩm"],
  ["DAMAGED_ITEMS", "Hàng hư hỏng"],
  ["OTHER", "Vấn đề khác"],
];

export default function InboundQueueSection({
  transfers = [],
  updateTransferStatus,
  loading,
  can,
  setMessage,
}) {
  const rows = transfers.filter((item) =>
    ["DESTINATION_RECEIVING", "PARTIALLY_RECEIVED"].includes(item.status),
  );
  const [queueView, setQueueView] = useTaskView(
    ["supplierReceipts", "transfers"],
    "supplierReceipts",
    "inbound",
  );
  const [quantities, setQuantities] = useState({});
  const [selectedTransferId, setSelectedTransferId] = useState(null);
  const [issueTransfer, setIssueTransfer] = useState(null);
  const [issueType, setIssueType] = useState("MISSING_ITEMS");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [receiptEvidence, setReceiptEvidence] = useState(null);
  const [issueEvidence, setIssueEvidence] = useState(null);
  const selectedTransfer = rows.find((item) => Number(item.id) === Number(selectedTransferId)) || null;
  const receiptItems = (transfer) =>
    (transfer.items || []).map((item) => ({
      productId: Number(item.product?.id || item.productId),
      quantity: Number(
        quantities[`${transfer.id}-${item.product?.id || item.productId}`] ??
          item.dispatchedQuantity ??
          item.quantity,
      ),
      damagedQuantity: 0,
      missingQuantity: 0,
    }));
  async function reportIssue() {
    if (!issueTransfer || !reason.trim() || !issueEvidence) {
      if (!issueEvidence) {
        setError("Vui lòng tải ảnh minh chứng tình trạng hàng đã nhận.");
      }
      return;
    }
    const result = await updateTransferStatus(
      issueTransfer.id,
      "DISCREPANCY_REPORTED",
      receiptItems(issueTransfer),
      reason.trim(),
      { issueType },
      issueEvidence,
    );
    if (!result || result.error) {
      setError(result?.error || "Không thể báo vấn đề.");
      return;
    }
    setIssueTransfer(null);
    setReason("");
    setIssueEvidence(null);
  }
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={queueView}
        ariaLabel="Loại hàng chờ nhận"
        items={[
          { id: "supplierReceipts", label: "Phiếu nhà cung cấp" },
          { id: "transfers", label: `Lô điều chuyển (${rows.length})` },
        ]}
        onSelect={setQueueView}
      />
      {queueView === "supplierReceipts" ? <div>
        <WorkflowDomainSection
          domain="purchaseOrders"
          title="Xác nhận phiếu nhận nhà cung cấp"
          description="Kiểm tra và xác nhận các phiếu được Supervisor phân công trực tiếp cho bạn."
          can={can}
          roleName="WAREHOUSE_STAFF"
          setMessage={setMessage}
        />
      </div> : null}
      {queueView === "transfers" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lô điều chuyển chờ nhận</h2>
            <p>
              Chỉ các lô được Supervisor phân công trực tiếp cho bạn mới xuất
              hiện. Tồn kho đích chỉ tăng sau khi xác nhận nhận đủ.
            </p>
          </div>
        </div>
        <div className={styles.listCards}>
          {rows.map((transfer) => (
            <article key={transfer.id} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Transfer #{transfer.id}</strong>
                <span>Từ {transfer.fromWarehouse?.branch?.name || "-"}</span>
              </div>
              <p>
                Phân công bởi{" "}
                {transfer.assignedBySupervisor?.fullName || "Supervisor"}
                {transfer.assignedAt
                  ? ` · ${formatDateTime(transfer.assignedAt)}`
                  : ""}
              </p>
              <div className={styles.ticketMeta}><span>{transfer.items?.length || 0} sản phẩm</span><span>{transfer.note || "Không có ghi chú"}</span></div>
              <div className={styles.ticketActions}><ViewDetailsButton label={`Xem chi tiết transfer #${transfer.id}`} onClick={() => { setReceiptEvidence(null); setSelectedTransferId(transfer.id); }} disabled={loading} /></div>
            </article>
          ))}
          {!rows.length ? (
            <div className={styles.emptyBox}>
              Không có lô điều chuyển nào được phân công cho bạn.
            </div>
          ) : null}
        </div>
      </section> : null}
      <Modal
        open={Boolean(selectedTransfer)}
        onClose={() => {
          if (!loading) {
            setSelectedTransferId(null);
            setReceiptEvidence(null);
          }
        }}
        closeDisabled={loading}
        title={`Chi tiết phiếu nhận transfer #${selectedTransfer?.id || ""}`}
        description="Kiểm tra nguồn gửi, ghi chú và số lượng thực nhận trước khi xác nhận."
        className={styles.auditLogModal}
        bodyClassName={styles.auditLogDetail}
      >
        {selectedTransfer ? <div className={styles.stack}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}><span>Chi nhánh gửi</span><strong>{selectedTransfer.fromWarehouse?.branch?.name || "-"}</strong><p>{selectedTransfer.fromWarehouse?.name || "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>Chi nhánh nhận</span><strong>{selectedTransfer.toWarehouse?.branch?.name || "-"}</strong><p>{selectedTransfer.toWarehouse?.name || "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>Người phân công</span><strong>{selectedTransfer.assignedBySupervisor?.fullName || "Supervisor"}</strong><p>{selectedTransfer.assignedAt ? formatDateTime(selectedTransfer.assignedAt) : "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>Trạng thái</span><strong>{getTransferStatusLabel(selectedTransfer.status)}</strong></div>
          </div>
          <div className={styles.ticketCard}><div className={styles.ticketTop}><strong>Ghi chú phiếu điều chuyển</strong></div><p>{selectedTransfer.note || "Không có ghi chú."}</p></div>
          <div className={styles.queueItemList}>{(selectedTransfer.items || []).map((item) => { const productId = item.product?.id || item.productId; const key = `${selectedTransfer.id}-${productId}`; const expected = item.dispatchedQuantity || item.quantity; return <label className={styles.queueItemRow} key={item.id}><strong>{item.product?.name || "-"} ({item.product?.sku || "-"})</strong><span>Dự kiến: {expected}</span><span>Thực nhận</span><input type="number" min="0" max={expected} value={quantities[key] ?? expected} onChange={(event) => setQuantities((current) => ({ ...current, [key]: event.target.value }))} /></label>; })}</div>
          <InventoryEvidenceInput
            file={receiptEvidence}
            onFileChange={setReceiptEvidence}
            disabled={loading}
            label="Ảnh minh chứng nhận hàng điều chuyển"
          />
          <div className={styles.formActions}>
            <button type="button" disabled={loading} onClick={() => { setSelectedTransferId(null); setReceiptEvidence(null); }}>Đóng</button>
            <button type="button" disabled={loading || !receiptEvidence} onClick={() => { setIssueTransfer(selectedTransfer); setIssueEvidence(receiptEvidence); setReceiptEvidence(null); setSelectedTransferId(null); setReason(""); setError(""); }}>Báo vấn đề</button>
            <button
              type="button"
              disabled={loading || !receiptEvidence}
              onClick={async () => {
                const result = await updateTransferStatus(
                  selectedTransfer.id,
                  "COMPLETED",
                  receiptItems(selectedTransfer),
                  "",
                  {},
                  receiptEvidence,
                );
                if (!result?.error) {
                  setSelectedTransferId(null);
                  setReceiptEvidence(null);
                }
              }}
            >
              {loading ? "Đang xác nhận..." : "Xác nhận nhận đủ"}
            </button>
          </div>
        </div> : null}
      </Modal>
      <RejectReasonModal
        open={Boolean(issueTransfer)}
        title={`Báo vấn đề transfer #${issueTransfer?.id || ""}`}
        description="Báo lỗi sẽ không cộng tồn kho và phiếu sẽ chờ Supervisor/Ops xử lý."
        entityInfo={[
          {
            label: "Chi nhánh gửi",
            value: issueTransfer?.fromWarehouse?.branch?.name,
          },
          {
            label: "Chi nhánh nhận",
            value: issueTransfer?.toWarehouse?.branch?.name,
          },
        ]}
        reason={reason}
        onReasonChange={setReason}
        onCancel={() => {
          if (!loading) {
            setIssueTransfer(null);
            setIssueEvidence(null);
          }
        }}
        onConfirm={reportIssue}
        loading={loading}
        error={error}
        reasonLabel="Mô tả vấn đề"
        confirmLabel="Xác nhận báo vấn đề"
        extraContent={<>
          <label>
            Loại vấn đề
            <select
              value={issueType}
              onChange={(event) => setIssueType(event.target.value)}
            >
              {ISSUE_TYPES.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <InventoryEvidenceInput
            file={issueEvidence}
            onFileChange={setIssueEvidence}
            disabled={loading}
            label="Ảnh minh chứng tình trạng hàng"
          />
        </>}
      />
    </section>
  );
}

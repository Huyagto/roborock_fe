import { useState } from "react";
import RejectReasonModal from "@/features/workbench/components/RejectReasonModal";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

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
}) {
  const rows = transfers.filter((item) =>
    ["DESTINATION_RECEIVING", "PARTIALLY_RECEIVED"].includes(item.status),
  );
  const [quantities, setQuantities] = useState({});
  const [issueTransfer, setIssueTransfer] = useState(null);
  const [issueType, setIssueType] = useState("MISSING_ITEMS");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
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
    if (!issueTransfer || !reason.trim()) return;
    const result = await updateTransferStatus(
      issueTransfer.id,
      "DISCREPANCY_REPORTED",
      receiptItems(issueTransfer),
      reason.trim(),
      { issueType },
    );
    if (!result || result.error) {
      setError(result?.error || "Không thể báo vấn đề.");
      return;
    }
    setIssueTransfer(null);
    setReason("");
  }
  return (
    <section className={styles.stack}>
      <div>
        <WorkflowDomainSection
          domain="purchaseOrders"
          title="Xác nhận phiếu nhận nhà cung cấp"
          description="Kiểm tra và xác nhận các phiếu được Supervisor phân công trực tiếp cho bạn."
          can={can}
          roleName="WAREHOUSE_STAFF"
        />
      </div>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Phiếu nhận điều chuyển</h2>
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
              <div className={styles.queueItemList}>
                {(transfer.items || []).map((item) => {
                  const productId = item.product?.id || item.productId;
                  const key = `${transfer.id}-${productId}`;
                  const expected = item.dispatchedQuantity || item.quantity;
                  return (
                    <label className={styles.queueItemRow} key={item.id}>
                      <strong>
                        {item.product?.name || "-"} ({item.product?.sku || "-"})
                      </strong>
                      <span>Dự kiến: {expected}</span>
                      <span>Thực nhận</span>
                      <input
                        type="number"
                        min="0"
                        max={expected}
                        value={quantities[key] ?? expected}
                        onChange={(event) =>
                          setQuantities((current) => ({
                            ...current,
                            [key]: event.target.value,
                          }))
                        }
                      />
                    </label>
                  );
                })}
              </div>
              <div className={styles.formActions}>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    updateTransferStatus(
                      transfer.id,
                      "COMPLETED",
                      receiptItems(transfer),
                    )
                  }
                >
                  Xác nhận nhận đủ
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setIssueTransfer(transfer);
                    setReason("");
                    setError("");
                  }}
                >
                  Báo vấn đề
                </button>
              </div>
            </article>
          ))}
          {!rows.length ? (
            <div className={styles.emptyBox}>
              Không có lô điều chuyển nào được phân công cho bạn.
            </div>
          ) : null}
        </div>
      </section>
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
        onCancel={() => !loading && setIssueTransfer(null)}
        onConfirm={reportIssue}
        loading={loading}
        error={error}
        reasonLabel="Mô tả vấn đề"
        confirmLabel="Xác nhận báo vấn đề"
        extraContent={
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
        }
      />
    </section>
  );
}

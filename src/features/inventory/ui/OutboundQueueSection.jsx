import { useMemo, useState } from "react";
import { PackageCheck, X, XCircle } from "lucide-react";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import Modal from "@/shared/ui/overlay/Modal";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";
import OnlinePickRequestDetails from "@/features/inventory/ui/OnlinePickRequestDetails";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import detailStyles from "@/features/inventory/styles/OutboundQueueSection.module.css";

function getPickRequestTimestamp(item) {
  const value = item?.createdAt || item?.requestedAt || item?.updatedAt || item?.order?.createdAt || "";
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

function buildSerialSelections(order) {
  return Object.fromEntries((order?.items || []).map((item) => [
    Number(item.id),
    (item.deviceSerialNumbers || []).slice(0, Number(item.quantity || 0)),
  ]));
}
function DeviceSerialSelection({ order, value, onChange, disabled }) {
  const selected = Object.values(value).flat().filter(Boolean);
  return (
    <section className={detailStyles.serialSection}>
      <div>
        <strong>Mã thiết bị xuất kho</strong>
        <p>Mã tạm được điền sẵn nhưng chưa gắn vào đơn. Warehouse có thể sửa hoặc giữ nguyên trước khi xác nhận.</p>
      </div>
      {(order.items || []).map((item, itemIndex) => {
        const itemId = Number(item.id);
        const current = value[itemId] || [];
        return (
          <div className={detailStyles.serialProduct} key={item.id || itemIndex}>
            <header>
              <strong>{item.product?.name || "Sản phẩm " + (itemIndex + 1)}</strong>
              <span>{current.filter(Boolean).length}/{Number(item.quantity || 0)} mã</span>
            </header>
            {Array.from({ length: Number(item.quantity || 0) }, (_, unitIndex) => (
              <label key={unitIndex}>
                Máy {unitIndex + 1}
                <input
                  type="text"
                  value={current[unitIndex] || ""}
                  disabled={disabled}
                  maxLength={160}
                  placeholder="Nhập mã thiết bị"
                  onChange={(event) => {
                    const next = [...current];
                    next[unitIndex] = event.target.value;
                    onChange({ ...value, [itemId]: next });
                  }}
                />
              </label>
            ))}
          </div>
        );
      })}
      {new Set(selected).size !== selected.length ? (
        <p className={detailStyles.serialError}>Mã thiết bị không được trùng nhau.</p>
      ) : null}
    </section>
  );
}
export default function OutboundQueueSection({
  pickRequests = [],
  normalizeVietnameseText,
  money,
  completePickRequest,
  rejectPickRequest,
  loading,
  dateTime,
  getWarehousePickRequestStatusLabel,
  transfers = [],
  updateTransferStatus,
}) {
  const [queueView, setQueueView] = useTaskView(["transfers", "orders"], "transfers", "queue");
  const [selectedPickKey, setSelectedPickKey] = useState("");
  const [rejectingPick, setRejectingPick] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [pickEvidence, setPickEvidence] = useState(null);
  const [serialSelections, setSerialSelections] = useState({});
  const [transferEvidence, setTransferEvidence] = useState({});
  const sortedPickRequests = useMemo(
    () => [...pickRequests].sort((left, right) => getPickRequestTimestamp(left) - getPickRequestTimestamp(right)),
    [pickRequests],
  );
  const effectivePickKey = sortedPickRequests.some((item) => `${item.type}-${item.id}` === selectedPickKey) ? selectedPickKey : "";
  const selectedPickRequest = sortedPickRequests.find((item) => `${item.type}-${item.id}` === effectivePickKey) || null;
  const customerProfile = selectedPickRequest?.customer?.profiles?.[0];
  const selectedSerialItems = (selectedPickRequest?.items || []).map((item) => ({
    itemId: Number(item.id),
    serialNumbers: serialSelections[Number(item.id)] || [],
  }));
  const selectedSerialNumbers = selectedSerialItems.flatMap((item) => item.serialNumbers).filter(Boolean);
  const serialSelectionValid = Boolean(selectedPickRequest)
    && selectedSerialItems.every((entry, index) => entry.serialNumbers.length === Number(selectedPickRequest.items[index]?.quantity || 0) && entry.serialNumbers.every(Boolean))
    && new Set(selectedSerialNumbers).size === selectedSerialNumbers.length;
  async function confirmSelectedPick() {
    if (!selectedPickRequest || !pickEvidence) return;
    const updated = await completePickRequest(
      selectedPickRequest.type,
      selectedPickRequest.id,
      pickEvidence,
      selectedSerialItems,
    );
    if (!updated) return;
    setSelectedPickKey("");
    setPickEvidence(null);
  }
  async function confirmPickRejection() {
    if (!rejectingPick || !rejectReason.trim()) return;
    const updated = await rejectPickRequest(rejectingPick.type, rejectingPick.id, rejectReason);
    if (!updated) {
      setRejectError("Không thể từ chối yêu cầu xuất hàng.");
      return;
    }
    setRejectingPick(null);
    setRejectReason("");
    setSelectedPickKey("");
  }
  const transferRows = transfers.filter((item) => ["WAITING_SOURCE_WAREHOUSE", "APPROVED", "SOURCE_WAREHOUSE_PICKING", "PARTIALLY_DISPATCHED"].includes(item.status));
  const dispatchItems = (transfer) => (transfer.items || []).map((item) => ({
    productId: Number(item.product?.id || item.productId),
    quantity: Math.max(0, Number(item.approvedQuantity || item.quantity) - Number(item.dispatchedQuantity || 0)),
  }));
  const confirmTransferOutbound = async (transfer) => {
    const evidenceFile = transferEvidence[transfer.id] || null;
    let result;
    if (transfer.status === "APPROVED") {
      result = await updateTransferStatus(
        transfer.id,
        "SOURCE_WAREHOUSE_PICKING",
      );
    } else if (
      ["SOURCE_WAREHOUSE_PICKING", "PARTIALLY_DISPATCHED"].includes(
        transfer.status,
      )
    ) {
      result = await updateTransferStatus(
        transfer.id,
        "DISPATCHED",
        dispatchItems(transfer),
        "",
        {},
        evidenceFile,
      );
    } else {
      result = await updateTransferStatus(
        transfer.id,
        "IN_TRANSIT",
        undefined,
        "",
        {},
        evidenceFile,
      );
    }
    if (result && !result.error) {
      setTransferEvidence((current) => ({ ...current, [transfer.id]: null }));
    }
    return result;
  };
  const transferActionLabel = (transfer) => {
    if (transfer.status === "APPROVED") return "Bắt đầu lấy hàng";
    if (["SOURCE_WAREHOUSE_PICKING", "PARTIALLY_DISPATCHED"].includes(transfer.status)) return "Xác nhận xuất đủ";
    return "Xác nhận xuất hàng";
  };

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={queueView}
        ariaLabel="Loại yêu cầu xuất kho"
        items={[
          { id: "transfers", label: `Phiếu điều chuyển (${transferRows.length})` },
          { id: "orders", label: `Yêu cầu xuất hàng (${sortedPickRequests.length})` },
        ]}
        onSelect={setQueueView}
      />
      {queueView === "transfers" ? (
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Phiếu xuất điều chuyển</h2></div></div>
        <div className={styles.listCards}>
          {transferRows.map((transfer) => {
            const needsEvidence = transfer.status !== "APPROVED";
            const evidenceFile = transferEvidence[transfer.id] || null;
            return (
              <article key={transfer.id} className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Transfer #{transfer.id}</strong>
                  <span>{transfer.toWarehouse?.branch?.name || "-"}</span>
                </div>
                <p>
                  {transfer.fromWarehouse?.name || "-"} →{" "}
                  {transfer.toWarehouse?.name || "-"}
                </p>
                <div className={styles.queueItemList}>
                  {(transfer.items || []).map((item) => (
                    <div className={styles.queueItemRow} key={item.id}>
                      <strong>{item.product?.name || "-"}</strong>
                      <span>SKU: {item.product?.sku || "-"}</span>
                      <span>
                        Cần xuất: {item.approvedQuantity || item.quantity} · Đã
                        xuất: {item.dispatchedQuantity || 0}
                      </span>
                    </div>
                  ))}
                </div>
                {needsEvidence ? (
                  <InventoryEvidenceInput
                    file={evidenceFile}
                    onFileChange={(file) =>
                      setTransferEvidence((current) => ({
                        ...current,
                        [transfer.id]: file,
                      }))
                    }
                    disabled={loading}
                    label="Ảnh minh chứng xuất kho"
                  />
                ) : null}
                <div className={styles.formActions}>
                  <button
                    type="button"
                    disabled={loading || (needsEvidence && !evidenceFile)}
                    onClick={() => confirmTransferOutbound(transfer)}
                  >
                    {loading
                      ? "Đang xử lý..."
                      : transferActionLabel(transfer)}
                  </button>
                </div>
              </article>
            );
          })}
          {!transferRows.length ? <div className={styles.emptyBox}>Không có phiếu điều chuyển đang chờ xuất.</div> : null}
        </div>
      </section>
      ) : <>
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Yêu cầu xuất đơn hàng</h2></div></div>
        <div className={styles.listCards}>
          {sortedPickRequests.map((item) => {
            const pickKey = `${item.type}-${item.id}`;
            const isSelected = pickKey === effectivePickKey;
            return <article key={pickKey} className={styles.ticketCard}><div className={styles.ticketTop}><strong>{item.type === "pos" ? `POS #${item.id}` : `Online #${item.id}`}</strong><span>{getWarehousePickRequestStatusLabel(item)}</span></div><p>{item.branch?.name || "Chưa gắn chi nhánh"}</p><div className={styles.ticketMeta}><span>{item.items?.length || 0} mặt hàng</span><span>{money(item.totalAmount)}</span><span>{dateTime(item.createdAt || item.requestedAt || item.updatedAt)}</span></div><div className={styles.ticketActions}><ViewDetailsButton label={`${isSelected ? "Đang xem" : "Xem"} chi tiết ${item.type === "pos" ? "đơn POS" : "đơn online"} #${item.id}`} onClick={() => { setPickEvidence(null); setSerialSelections(buildSerialSelections(item)); setSelectedPickKey(pickKey); }} disabled={loading && isSelected} /></div></article>;
          })}
          {!sortedPickRequests.length ? <div className={styles.emptyBox}>Chưa có yêu cầu xuất đơn hàng chờ Warehouse xử lý.</div> : null}
        </div>
      </section>

      </>}
      <Modal
        open={Boolean(selectedPickRequest)}
        onClose={() => {
          if (!loading) {
            setSelectedPickKey("");
            setPickEvidence(null);
          }
        }}
        closeDisabled={loading}
        title={
          "Chi tiết "
          + (selectedPickRequest?.type === "pos" ? "đơn POS " : "đơn online ")
          + (
            selectedPickRequest?.type === "online"
              ? selectedPickRequest?.code || "#" + (selectedPickRequest?.id || "")
              : "#" + (selectedPickRequest?.id || "")
          )
        }
        description="Kiểm tra người nhận, sản phẩm và thanh toán trước khi xuất kho."
        className={[styles.auditLogModal, detailStyles.orderModal].join(" ")}
        bodyClassName={detailStyles.orderModalBody}
        footer={selectedPickRequest ? (
          <div className={detailStyles.modalActions}>
            <button
              type="button"
              onClick={() => {
                setSelectedPickKey("");
                setPickEvidence(null);
              }}
              disabled={loading}
            >
              <X size={15} />
              Đóng
            </button>
            <div className={detailStyles.modalActionGroup}>
              <button
                type="button"
                className={detailStyles.rejectButton}
                onClick={() => {
                  setRejectingPick(selectedPickRequest);
                  setRejectReason("");
                  setRejectError("");
                  setSelectedPickKey("");
                  setPickEvidence(null);
                }}
                disabled={loading}
              >
                <XCircle size={15} />
                Từ chối
              </button>
              <button
                type="button"
                className={detailStyles.confirmButton}
                onClick={confirmSelectedPick}
                disabled={loading || !pickEvidence || !serialSelectionValid}
              >
                <PackageCheck size={15} />
                {loading ? "Đang xác nhận..." : "Xác nhận xuất kho"}
              </button>
            </div>
          </div>
        ) : null}
      >
        {selectedPickRequest?.type === "online" ? (
          <div className={styles.stack}>
            <OnlinePickRequestDetails
              order={selectedPickRequest}
              money={money}
              dateTime={dateTime}
              normalizeVietnameseText={normalizeVietnameseText}
            />
            <DeviceSerialSelection order={selectedPickRequest} value={serialSelections} onChange={setSerialSelections} disabled={loading} />
            <InventoryEvidenceInput
              file={pickEvidence}
              onFileChange={setPickEvidence}
              disabled={loading}
              label="Ảnh minh chứng xuất đơn online"
              existingEvidence={
                selectedPickRequest.outboundEvidenceUrl
                  ? [selectedPickRequest.outboundEvidenceUrl]
                  : []
              }
            />
          </div>
        ) : selectedPickRequest ? (
          <div className={[styles.stack, detailStyles.posDetails].join(" ")}>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Trạng thái</span>
                <strong>
                  {getWarehousePickRequestStatusLabel(selectedPickRequest)}
                </strong>
                <p>
                  {dateTime(
                    selectedPickRequest.createdAt
                    || selectedPickRequest.requestedAt
                    || selectedPickRequest.updatedAt,
                  )}
                </p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Chi nhánh</span>
                <strong>
                  {selectedPickRequest.branch?.name || "Chưa gắn chi nhánh"}
                </strong>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Khách hàng</span>
                <strong>
                  {selectedPickRequest.customer?.fullName || "Khách lẻ"}
                </strong>
                <p>
                  {selectedPickRequest.customer?.email || "-"}
                  {customerProfile?.phone ? " · " + customerProfile.phone : ""}
                </p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Tổng tiền</span>
                <strong>{money(selectedPickRequest.totalAmount)}</strong>
                <p>{selectedPickRequest.items?.length || 0} mặt hàng</p>
              </div>
            </div>
            <div className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Ghi chú từ POS</strong>
              </div>
              <p>
                {normalizeVietnameseText(selectedPickRequest.note)
                  || "Không có ghi chú."}
              </p>
            </div>
            <div className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>Danh sách sản phẩm cần lấy</strong>
              </div>
              {selectedPickRequest.items?.length ? (
                <div className={styles.queueItemList}>
                  {selectedPickRequest.items.map((item, index) => (
                    <div
                      key={
                        effectivePickKey
                        + "-item-"
                        + (item.id || index)
                      }
                      className={styles.queueItemRow}
                    >
                      <strong>
                        {item.product?.name || "Sản phẩm " + (index + 1)}
                      </strong>
                      <span>SKU: {item.product?.sku || "-"}</span>
                      <span>Số lượng: {item.quantity || 0}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyBox}>
                  Đơn này chưa có sản phẩm để xuất kho.
                </div>
              )}
            </div>
            <DeviceSerialSelection order={selectedPickRequest} value={serialSelections} onChange={setSerialSelections} disabled={loading} />
            <InventoryEvidenceInput
              file={pickEvidence}
              onFileChange={setPickEvidence}
              disabled={loading}
              label="Ảnh minh chứng xuất đơn POS"
              existingEvidence={
                selectedPickRequest.outboundEvidenceUrl
                  ? [selectedPickRequest.outboundEvidenceUrl]
                  : []
              }
            />
          </div>
        ) : null}
      </Modal>
      <RejectReasonModal
        open={Boolean(rejectingPick)}
        title={`Từ chối yêu cầu xuất ${rejectingPick?.type === "pos" ? "POS" : "online"} #${rejectingPick?.id || ""}`}
        description="Lý do sẽ được gửi lại cho bộ phận tạo yêu cầu để xử lý."
        entityInfo={[{ label: "Chi nhánh", value: rejectingPick?.branch?.name }, { label: "Khách hàng", value: rejectingPick?.customer?.fullName || "Khách lẻ" }]}
        reason={rejectReason}
        onReasonChange={setRejectReason}
        onCancel={() => !loading && setRejectingPick(null)}
        onConfirm={confirmPickRejection}
        loading={loading}
        error={rejectError}
        reasonLabel="Lý do từ chối"
        confirmLabel="Xác nhận từ chối"
      />
    </section>
  );
}

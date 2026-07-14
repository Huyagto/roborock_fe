import { useEffect, useMemo, useState } from "react";
import { Eye } from "lucide-react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { BranchReportCards } from "./ProcurementInboundSection";
import SourcingSnapshotSummary from "./SourcingSnapshotSummary";

function BodProcurementDetails({
  request,
  loading,
  updateProcurementStatusAction,
  setActiveId,
  dateTime,
  onClose,
}) {
  const [rejectionReason, setRejectionReason] = useState("");
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !loading) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose]);

  async function rejectRequest() {
    const completed = await updateProcurementStatusAction(
      request.id,
      "REJECTED",
      `Đã từ chối yêu cầu nhập #${request.id}.`,
      { rejectionReason: rejectionReason.trim() },
    );
    if (completed) onClose();
  }

  async function approveRequest() {
    const completed = await updateProcurementStatusAction(
      request.id,
      "BOD_APPROVED",
      `Đã duyệt yêu cầu nhập #${request.id}.`,
    );
    if (!completed) return;
    onClose();
    setActiveId("workflowCenter", { domain: "purchaseOrders" });
  }

  return (
    <div
      className={styles.auditLogModalOverlay}
      onClick={() => {
        if (!loading) onClose();
      }}
      role="presentation"
    >
      <section
        className={styles.auditLogModal}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bod-procurement-detail-title"
      >
        <div className={styles.panelHeader}>
          <div>
            <h2 id="bod-procurement-detail-title">Chi tiết yêu cầu #{request.id}</h2>
            <p>Sau khi duyệt, hệ thống tự tạo đơn mua hàng từ nhà cung cấp cho toàn bộ mặt hàng trong yêu cầu.</p>
          </div>
          <button
            type="button"
            className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
            onClick={onClose}
            disabled={loading}
            aria-label="Đóng chi tiết yêu cầu"
            autoFocus
          >
            ×
          </button>
        </div>

        <div className={styles.auditLogDetail}>
          <div className={styles.ticketCard}>
            <div className={styles.ticketTop}><strong>Kiểm tra nguồn nội bộ</strong></div>
            <SourcingSnapshotSummary request={request} />
          </div>

          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Kho yêu cầu</span>
              <strong>{request.warehouse?.branch?.name || "-"}</strong>
              <p>{request.warehouse?.name || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Người tạo</span>
              <strong>{request.requester?.fullName || "-"}</strong>
              <p>{request.requester?.email || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Nhà cung cấp</span>
              <strong>{request.supplier?.name || "Chưa gắn NCC"}</strong>
              <p>{dateTime(request.createdAt)}</p>
            </div>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Mặt hàng yêu cầu</span>
            <div className={styles.listCards}>
              {(request.items || []).map((item, index) => (
                <article key={`${request.id}-${item.product?.id || index}`} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{item.product?.name || "Sản phẩm"}</strong>
                    <span>SL {item.quantity || 0}</span>
                  </div>
                  <p>{item.product?.sku || "Chưa có SKU"}</p>
                </article>
              ))}
            </div>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Ghi chú yêu cầu</span>
            <p>{request.note || "Không có ghi chú."}</p>
          </div>

          <label>
            Lý do từ chối (bắt buộc khi từ chối)
            <textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} />
          </label>
          <div className={styles.ticketActions}>
            <button type="button" onClick={rejectRequest} disabled={loading || rejectionReason.trim().length < 3}>
              Từ chối yêu cầu
            </button>
            <button type="button" onClick={approveRequest} disabled={loading}>
              Duyệt và tạo đơn mua hàng
            </button>
          </div>

          <div className={styles.emptyBox}>
            Bước tiếp theo: hệ thống tạo đơn mua hàng ở trạng thái nháp để BOD kiểm tra trước khi gửi nhà cung cấp.
          </div>
        </div>
      </section>
    </div>
  );
}

export default function BodProcurementApprovalSection({
  procurementRequests,
  auditLogs,
  selectedBodProcurementId,
  setSelectedBodProcurementId,
  setActiveId,
  loading,
  updateProcurementStatusAction,
  dateTime,
}) {
  const pendingBodProcurementRows = useMemo(
    () =>
      procurementRequests
        .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    [procurementRequests],
  );
  const selectedBodProcurement = pendingBodProcurementRows.find(
    (item) => String(item.id) === String(selectedBodProcurementId),
  ) || null;

  return (
    <>
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Duyệt yêu cầu nhập từ Operations Manager</h2>
              <p>Chọn một yêu cầu để xem chi tiết, phê duyệt hoặc từ chối.</p>
            </div>
          </div>
          <div className={styles.listCards}>
            {pendingBodProcurementRows.map((row) => (
              <button
                key={row.id}
                type="button"
                className={styles.auditLogRow}
                onClick={() => setSelectedBodProcurementId(String(row.id))}
                aria-haspopup="dialog"
                aria-label={`Xem chi tiết yêu cầu #${row.id}`}
                title="Xem chi tiết"
              >
                <div className={styles.auditLogRowTop}>
                  <strong>Yêu cầu #{row.id}</strong>
                  <span>{row.status}</span>
                </div>
                <p>
                  {row.warehouse?.branch?.name || "-"} / {row.warehouse?.name || "-"} • {row.requester?.fullName || "-"}
                </p>
                <div className={styles.ticketMeta}>
                  <span>{row.supplier?.name || "Chưa gắn NCC"}</span>
                  <span>{row.items?.length || 0} mặt hàng</span>
                  <span>{dateTime(row.createdAt)}</span>
                </div>
                <span className={styles.linkLike} aria-hidden="true"><Eye size={14} strokeWidth={2} /></span>
              </button>
            ))}
            {!pendingBodProcurementRows.length ? (
              <div className={styles.emptyBox}>Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt.</div>
            ) : null}
          </div>
        </section>

        <BranchReportCards auditLogs={auditLogs} dateTime={dateTime} />
      </section>

      {selectedBodProcurement ? (
        <BodProcurementDetails
          request={selectedBodProcurement}
          loading={loading}
          updateProcurementStatusAction={updateProcurementStatusAction}
          setActiveId={setActiveId}
          dateTime={dateTime}
          onClose={() => setSelectedBodProcurementId("")}
        />
      ) : null}
    </>
  );
}

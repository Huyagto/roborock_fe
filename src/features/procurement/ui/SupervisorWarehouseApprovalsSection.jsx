"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import {
  getStocktakingStatusLabel,
  getWorkflowStatusLabel,
} from "@/shared/lib/operationalStatusLabels";
import StocktakingDetailModal from "@/features/inventory/ui/StocktakingDetailModal";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

function requestInfo(request) {
  return [
    { label: "Mã yêu cầu", value: `#${request?.id || "-"}` },
    { label: "Chi nhánh nhận hàng", value: request?.warehouse?.branch?.name },
    { label: "Kho nhận hàng", value: request?.warehouse?.name },
    { label: "Người yêu cầu", value: request?.requester?.fullName || request?.requester?.email },
  ];
}

function ProcurementRequestDetails({ request, Table, loading, actionError, onApprove, onReject, onClose }) {
  const items = Array.isArray(request.items) ? request.items : [];
  const totalQuantity = items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={loading}
      title={`Chi tiết yêu cầu nhập #${request.id}`}
      description="Kiểm tra chi nhánh nhận, sản phẩm và số lượng trước khi quyết định."
      className={styles.auditLogModal}
    >
      <div className={styles.auditLogDetail}>
        <div className={styles.orderDetailGrid}>
          <div className={styles.orderDetailBlock}>
            <span>Chi nhánh nhận hàng</span>
            <strong>{request.warehouse?.branch?.name || "-"}</strong>
            <p>Đơn vị sẽ nhận hàng bổ sung</p>
          </div>
          <div className={styles.orderDetailBlock}>
            <span>Kho nhận hàng</span>
            <strong>{request.warehouse?.name || "-"}</strong>
            <p>{request.warehouse?.branch?.name || "Chưa có thông tin chi nhánh"}</p>
          </div>
          <div className={styles.orderDetailBlock}>
            <span>Người tạo yêu cầu</span>
            <strong>{request.requester?.fullName || "-"}</strong>
            <p>Yêu cầu nhập #{request.id}</p>
          </div>
          <div className={styles.orderDetailBlock}>
            <span>Trạng thái</span>
            <strong>{getWorkflowStatusLabel(request.status)}</strong>
            <p>Đang chờ Supervisor quyết định</p>
          </div>
          <div className={styles.orderDetailBlock}>
            <span>Mặt hàng</span>
            <strong>{items.length}</strong>
            <p>Số dòng sản phẩm trong yêu cầu</p>
          </div>
          <div className={styles.orderDetailBlock}>
            <span>Tổng số lượng cần</span>
            <strong>{totalQuantity}</strong>
            <p>Tổng số sản phẩm cần bổ sung</p>
          </div>
        </div>

        <section className={styles.ticketCard}>
          <div className={styles.ticketTop}>
            <strong>Sản phẩm cần giao</strong>
            <span>{items.length} mặt hàng</span>
          </div>
          <Table
            rows={items}
            columns={[
              { key: "product", label: "Sản phẩm", render: (item) => item.product?.name || item.productName || "Sản phẩm chưa xác định" },
              { key: "sku", label: "SKU", render: (item) => item.product?.sku || item.sku || "-" },
              { key: "quantity", label: "Số lượng cần", render: (item) => Number(item.quantity || 0) },
            ]}
            emptyText="Yêu cầu chưa có mặt hàng."
          />
        </section>

        <div className={styles.auditLogDetailBlock}>
          <span>Lý do / ghi chú</span>
          <p>{String(request.note || "").trim() || "Không có ghi chú."}</p>
        </div>

        {request.rejectionReason ? (
          <div className={styles.auditLogDetailBlock}>
            <span>Lý do từ chối</span>
            <p>{request.rejectionReason}</p>
          </div>
        ) : null}

        {actionError ? <div className={styles.errorBox} role="alert">{actionError}</div> : null}

        <div className={styles.formActions}>
          <button type="button" onClick={onClose} disabled={loading}>Đóng</button>
          <button type="button" onClick={onReject} disabled={loading}>Từ chối</button>
          <button type="button" onClick={onApprove} disabled={loading}>Chấp nhận &amp; gửi Operations</button>
        </div>
      </div>
    </Modal>
  );
}

export default function SupervisorWarehouseApprovalsSection({
  procurementRequests,
  pendingStocktakingApprovals,
  loading,
  updateProcurementStatusAction,
  currentWorkbenchBranchId,
  dateTime,
  setError,
  setMessage,
  setStocktakings,
  Table,
}) {
  const searchParams = useSearchParams();
  const [view, setView] = useTaskView(["procurement", "stocktake"], "procurement", "subview");
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [actionError, setActionError] = useState("");
  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [selectedStocktakingId, setSelectedStocktakingId] = useState(
    () => searchParams.get("stocktakingId") || null,
  );

  const pendingProcurementRows = procurementRequests.filter((row) => {
    const branchId = String(row.warehouse?.branch?.id || row.warehouse?.branchId || "");
    return String(row.status || "").toUpperCase() === "PENDING_SUPERVISOR_APPROVAL"
      && Boolean(currentWorkbenchBranchId)
      && branchId === String(currentWorkbenchBranchId);
  });
  const selectedRequest = pendingProcurementRows.find((row) => String(row.id) === selectedRequestId) || null;

  function openRequestDetails(row) {
    setActionError("");
    setSelectedRequestId(String(row.id));
  }

  async function approveRequest() {
    if (!selectedRequest || loading) return;
    setActionError("");
    const done = await updateProcurementStatusAction(
      selectedRequest.id,
      "OPS_REVIEWING",
      `Đã duyệt và gửi yêu cầu nhập #${selectedRequest.id} tới Operations.`,
    );
    if (done) setSelectedRequestId("");
    else setActionError("Không thể chấp nhận yêu cầu nhập hàng.");
  }

  function openRejectRequest() {
    if (!selectedRequest) return;
    setRejectingRequest(selectedRequest);
    setRejectionReason("");
    setRejectError("");
  }

  async function confirmRejectRequest() {
    if (!rejectingRequest || rejectionReason.trim().length < 3 || loading) return;
    setRejectError("");
    const done = await updateProcurementStatusAction(
      rejectingRequest.id,
      "REJECTED",
      `Đã từ chối yêu cầu nhập #${rejectingRequest.id}.`,
      { rejectionReason: rejectionReason.trim() },
    );
    if (!done) {
      setRejectError("Không thể từ chối yêu cầu nhập hàng.");
      return;
    }
    setRejectingRequest(null);
    setSelectedRequestId("");
    setRejectionReason("");
  }

  return (
    <>
      <section className={styles.stack}>
        <WorkbenchSubnav
          activeId={view}
          ariaLabel="Loại phê duyệt kho"
          items={[
            { id: "procurement", label: `Yêu cầu nhập hàng (${pendingProcurementRows.length})` },
            { id: "stocktake", label: `Báo cáo kiểm kê (${pendingStocktakingApprovals.length})` },
          ]}
          onSelect={setView}
        />

        {view === "procurement" ? (
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Yêu cầu nhập hàng từ Warehouse</h2>
                <p>Mở chi tiết để kiểm tra nơi nhận, sản phẩm và số lượng trước khi phê duyệt.</p>
              </div>
            </div>
            <Table
              rows={pendingProcurementRows}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "warehouse", label: "Nơi nhận", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      <ViewDetailsButton
                        label={`Xem chi tiết yêu cầu nhập #${row.id}`}
                        onClick={() => openRequestDetails(row)}
                        disabled={loading}
                      />
                    </div>
                  ),
                },
              ]}
              emptyText="Không có yêu cầu nhập hàng nào từ Warehouse đang chờ duyệt."
            />
          </section>
        ) : null}

        {view === "stocktake" ? (
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Báo cáo chênh lệch kho</h2>
                <p>Xác nhận báo cáo kiểm kê do Warehouse gửi lên.</p>
              </div>
            </div>
            <Table
              rows={pendingStocktakingApprovals}
              columns={[
                { key: "id", label: "Mã", render: (row) => row.code || `KK-${String(row.id).padStart(6, "0")}` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "status", label: "Trạng thái", render: (row) => getStocktakingStatusLabel(row.status) },
                { key: "items", label: "Chờ xử lý", render: (row) => row.summary?.pendingReviewItems || 0 },
                {
                  key: "actions",
                  label: "Chi tiết",
                  render: (row) => (
                    <ViewDetailsButton
                      label={`Xem chênh lệch ${row.code || `phiếu #${row.id}`}`}
                      onClick={() => setSelectedStocktakingId(row.id)}
                      disabled={loading}
                    />
                  ),
                },
              ]}
              emptyText="Không có báo cáo kiểm kê nào đang chờ duyệt."
            />
          </section>
        ) : null}
      </section>

      {selectedRequest ? (
        <ProcurementRequestDetails
          request={selectedRequest}
          Table={Table}
          loading={loading}
          actionError={actionError}
          onApprove={approveRequest}
          onReject={openRejectRequest}
          onClose={() => !loading && setSelectedRequestId("")}
        />
      ) : null}

      {selectedStocktakingId ? (
        <StocktakingDetailModal
          stocktakingId={selectedStocktakingId}
          canReview
          dateTime={dateTime}
          onClose={() => setSelectedStocktakingId(null)}
          onStocktakingChange={(updated) => setStocktakings((current) => (
            current.map((row) => Number(row.id) === Number(updated.id) ? updated : row)
          ))}
          setError={setError}
          setMessage={setMessage}
        />
      ) : null}

      <RejectReasonModal
        open={Boolean(rejectingRequest)}
        title={`Từ chối yêu cầu nhập #${rejectingRequest?.id || ""}`}
        description="Yêu cầu chỉ bị từ chối sau khi xác nhận lý do."
        entityInfo={requestInfo(rejectingRequest)}
        reason={rejectionReason}
        onReasonChange={setRejectionReason}
        onCancel={() => !loading && setRejectingRequest(null)}
        onConfirm={confirmRejectRequest}
        loading={loading}
        error={rejectError}
      />
    </>
  );
}

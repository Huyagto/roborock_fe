import { useEffect, useState } from "react";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

function ProcurementRequestDetails({ request, Table, onClose }) {
  const items = Array.isArray(request.items) ? request.items : [];
  const totalQuantity = items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.auditLogModalOverlay} onClick={onClose} role="presentation">
      <section
        className={styles.auditLogModal}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="procurement-request-detail-title"
      >
        <div className={styles.panelHeader}>
          <div>
            <h2 id="procurement-request-detail-title">Chi tiết yêu cầu nhập #{request.id}</h2>
            <p>Kiểm tra mặt hàng, số lượng và ghi chú trước khi phê duyệt.</p>
          </div>
          <button
            type="button"
            className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
            onClick={onClose}
            aria-label="Đóng chi tiết yêu cầu nhập"
            autoFocus
          >
            ×
          </button>
        </div>

        <div className={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Kho yêu cầu</span>
              <strong>{request.warehouse?.name || "-"}</strong>
              <p>{request.warehouse?.branch?.name || "Chưa có thông tin chi nhánh"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Mặt hàng</span>
              <strong>{items.length}</strong>
              <p>Số dòng sản phẩm trong yêu cầu</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Tổng số lượng</span>
              <strong>{totalQuantity}</strong>
              <p>Tổng số sản phẩm cần bổ sung</p>
            </div>
          </div>

          <Table
            rows={items}
            columns={[
              { key: "product", label: "Sản phẩm", render: (item) => item.product?.name || item.productName || "Sản phẩm chưa xác định" },
              { key: "sku", label: "SKU", render: (item) => item.product?.sku || item.sku || "-" },
              { key: "quantity", label: "Số lượng", render: (item) => Number(item.quantity || 0) },
            ]}
            emptyText="Yêu cầu chưa có mặt hàng."
          />

          <div className={styles.auditLogDetailBlock}>
            <span>Ghi chú</span>
            <p>{String(request.note || "").trim() || "Không có ghi chú."}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function SupervisorWarehouseApprovalsSection({
  procurementRequests,
  pendingStocktakingApprovals,
  loading,
  approveStocktakingReport,
  updateProcurementStatusAction,
  currentWorkbenchBranchId,
  Table,
}) {
  const [view, setView] = useTaskView(["procurement", "stocktake"], "procurement", "subview");
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [rejectingRequestId, setRejectingRequestId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const pendingProcurementRows = procurementRequests.filter((row) => {
    const branchId = String(row.warehouse?.branch?.id || row.warehouse?.branchId || "");
    return String(row.status || "").toUpperCase() === "PENDING_SUPERVISOR_APPROVAL"
      && Boolean(currentWorkbenchBranchId)
      && branchId === String(currentWorkbenchBranchId);
  });
  const selectedRequest = procurementRequests.find((row) => String(row.id) === selectedRequestId) || null;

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

      {view === "procurement" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập hàng từ warehouse</h2>
            <p>Duyệt nhu cầu bổ sung hàng của kho chi nhánh trước khi gửi Operations xử lý.</p>
          </div>
        </div>
        <Table
          rows={pendingProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button
                    type="button"
                    onClick={() => updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã duyệt và gửi yêu cầu nhập #${row.id} tới Operations.`)}
                    disabled={loading}
                  >
                    Duyệt &amp; gửi Operations
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRejectingRequestId(String(row.id)); setRejectionReason(""); }}
                    disabled={loading}
                  >
                    Từ chối
                  </button>
                  <ViewDetailsButton
                    label={`Xem chi tiết yêu cầu nhập #${row.id}`}
                    onClick={() => setSelectedRequestId(String(row.id))}
                  />
                </div>
              ),
            },
          ]}
          emptyText="Không có yêu cầu nhập hàng nào từ warehouse đang chờ duyệt."
        />
        {rejectingRequestId ? (
          <div className={styles.ticketCard}>
            <label>
              Lý do từ chối yêu cầu #{rejectingRequestId}
              <textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} />
            </label>
            <div className={styles.formActions}>
              <button type="button" disabled={loading || rejectionReason.trim().length < 3} onClick={async () => {
                const done = await updateProcurementStatusAction(Number(rejectingRequestId), "REJECTED", `Đã từ chối yêu cầu nhập #${rejectingRequestId}.`, { rejectionReason: rejectionReason.trim() });
                if (done) { setRejectingRequestId(""); setRejectionReason(""); }
              }}>Xác nhận từ chối</button>
              <button type="button" disabled={loading} onClick={() => setRejectingRequestId("")}>Hủy</button>
            </div>
          </div>
        ) : null}
      </section> : null}

      {view === "stocktake" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Báo cáo chênh lệch kho</h2>
            <p>Xác nhận báo cáo kiểm kê do warehouse gửi lên.</p>
          </div>
        </div>
        <Table
          rows={pendingStocktakingApprovals}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => getWorkflowStatusLabel(row.status) },
            { key: "items", label: "Sai lệch", render: (row) => row.items?.filter((item) => Number(item.actualQuantity) !== Number(item.systemQuantity)).length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <button type="button" onClick={() => approveStocktakingReport(row.id, row.status)} disabled={loading}>
                  {String(row.status || "").toUpperCase() === "SUBMITTED" ? "Tiếp nhận kiểm tra" : "Xác nhận báo cáo"}
                </button>
              ),
            },
          ]}
          emptyText="Không có báo cáo kiểm kê nào đang chờ duyệt."
        />
      </section> : null}
      </section>

      {selectedRequest ? (
        <ProcurementRequestDetails
          request={selectedRequest}
          Table={Table}
          onClose={() => setSelectedRequestId("")}
        />
      ) : null}
    </>
  );
}

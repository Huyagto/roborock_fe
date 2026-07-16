import { useState } from "react";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import Modal from "@/shared/ui/overlay/Modal";

function ProcurementRequestDetails({ request, Table, onClose }) {
  const items = Array.isArray(request.items) ? request.items : [];
  const totalQuantity = items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  return (
    <Modal open onClose={onClose} title={`Chi tiết yêu cầu nhập #${request.id}`} description="Kiểm tra mặt hàng, số lượng và ghi chú trước khi phê duyệt." className={styles.auditLogModal}>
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
    </Modal>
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

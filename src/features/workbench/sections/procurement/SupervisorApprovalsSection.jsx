import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { ProcurementProductFields } from "./ProcurementInboundSection";
import { getProcurementStatusLabel } from "@/features/workbench/domain/procurementLabels";
import { getTransferStatusLabel, getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";

export default function SupervisorApprovalsSection({
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  procurementRequests,
  supervisorTransferRows,
  pendingStocktakingApprovals,
  loading,
  updateTransferStatus,
  approveStocktakingReport,
  submitSupervisorProcurementRequest,
  updateProcurementStatusAction,
  normalizeVietnameseText,
  Table,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Phê duyệt yêu cầu</h2>
            <p>Duyệt hoặc từ chối yêu cầu chuyển hàng xuất phát từ chi nhánh đang quản lý.</p>
          </div>
        </div>
        <Table
          rows={supervisorTransferRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
            { key: "status", label: "Trạng thái", render: (row) => getTransferStatusLabel(row.status) },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} dòng` },
            { key: "note", label: "Ghi chú", render: (row) => normalizeVietnameseText(row.note) || "-" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => {
                const normalizedStatus = String(row.status || "").toUpperCase();
                const canApproveTransfer = ["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL", "REQUESTED"].includes(normalizedStatus);

                return (
                  <div className={styles.inlineActions}>
                    {canApproveTransfer ? (
                      <>
                        <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>
                          Duyệt
                        </button>
                        <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>
                          Từ chối
                        </button>
                      </>
                    ) : null}
                    {!canApproveTransfer ? <span>{getTransferStatusLabel(normalizedStatus)}</span> : null}
                  </div>
                );
              },
            },
          ]}
          emptyText="Chưa có yêu cầu phê duyệt."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Duyệt báo cáo chênh lệch kho</h2>
            <p>Xác nhận các báo cáo kiểm kê đã được warehouse gửi lên supervisor.</p>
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
                <button type="button" onClick={() => approveStocktakingReport(row.id)} disabled={loading}>
                  Duyệt báo cáo
                </button>
              ),
            },
          ]}
          emptyText="Chưa có báo cáo kiểm kê nào chờ duyệt."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập hàng gửi Operations Manager</h2>
            <p>Tạo và duyệt các procurement request ở cấp chi nhánh trước khi chuyển lên Operations Manager.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <ProcurementProductFields
            importForm={importForm}
            setImportForm={setImportForm}
            warehouses={warehouses}
            procurementProductOptions={procurementProductOptions}
            procurementProductOptionMap={procurementProductOptionMap}
          />
          <div className={styles.formActions}>
            <button type="button" onClick={submitSupervisorProcurementRequest} disabled={loading}>
              Tạo yêu cầu nhập hàng
            </button>
          </div>
        </div>
        <Table
          rows={procurementRequests}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => getProcurementStatusLabel(row.status) },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) =>
                row.status === "PENDING_SUPERVISOR_APPROVAL" ? (
                  <div className={styles.inlineActions}>
                    <button type="button" onClick={() => updateProcurementStatusAction(row.id, "SUPERVISOR_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>
                      Duyệt
                    </button>
                    <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>
                      Từ chối
                    </button>
                  </div>
                ) : (
                  getProcurementStatusLabel(row.status)
                ),
            },
          ]}
          emptyText="Chưa có yêu cầu nhập hàng."
        />
      </section>
    </section>
  );
}

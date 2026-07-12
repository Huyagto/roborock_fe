import { useMemo } from "react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { BranchReportCards } from "./ProcurementInboundSection";

export default function BodProcurementApprovalSection({
  procurementRequests,
  auditLogs,
  selectedBodProcurementId,
  setSelectedBodProcurementId,
  setImportForm,
  setActiveId,
  loading,
  updateProcurementStatusAction,
  Table,
  dateTime,
}) {
  const pendingBodProcurementRows = useMemo(
    () =>
      procurementRequests
        .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    [procurementRequests],
  );
  const selectedBodProcurement =
    pendingBodProcurementRows.find((item) => String(item.id) === String(selectedBodProcurementId)) ||
    pendingBodProcurementRows[0] ||
    null;

  if (selectedBodProcurement !== undefined) {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Duyệt yêu cầu nhập từ Operations Manager</h2>
              <p>Xem chi tiết yêu cầu, từ chối nếu chưa hợp lý hoặc chuyển tiếp sang bước tạo đơn NCC bằng chính dữ liệu đã duyệt.</p>
            </div>
          </div>
          <div className={styles.listCards}>
            {pendingBodProcurementRows.map((row) => (
              <button
                key={row.id}
                type="button"
                className={`${styles.auditLogRow} ${String(selectedBodProcurement?.id) === String(row.id) ? styles.auditLogRowActive : ""}`}
                onClick={() => setSelectedBodProcurementId(String(row.id))}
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
              </button>
            ))}
            {!pendingBodProcurementRows.length ? <div className={styles.emptyBox}>Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt.</div> : null}
          </div>
        </section>

        {selectedBodProcurement ? (
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Chi tiết yêu cầu #{selectedBodProcurement.id}</h2>
                <p>Sau khi kiểm tra xong, có thể từ chối hoặc chuyển sang bước tạo phiếu nhập NCC đã điền sẵn dữ liệu.</p>
              </div>
            </div>
            <div className={styles.auditLogDetail}>
              <div className={styles.orderDetailGrid}>
                <div className={styles.orderDetailBlock}>
                  <span>Kho yêu cầu</span>
                  <strong>{selectedBodProcurement.warehouse?.branch?.name || "-"}</strong>
                  <p>{selectedBodProcurement.warehouse?.name || "-"}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Người tạo</span>
                  <strong>{selectedBodProcurement.requester?.fullName || "-"}</strong>
                  <p>{selectedBodProcurement.requester?.email || "-"}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Nhà cung cấp</span>
                  <strong>{selectedBodProcurement.supplier?.name || "Chưa gắn NCC"}</strong>
                  <p>{dateTime(selectedBodProcurement.createdAt)}</p>
                </div>
              </div>
              <div className={styles.auditLogDetailBlock}>
                <span>Mặt hàng yêu cầu</span>
                <div className={styles.listCards}>
                  {(selectedBodProcurement.items || []).map((item, index) => (
                    <article key={`${selectedBodProcurement.id}-${item.product?.id || index}`} className={styles.ticketCard}>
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
                <p>{selectedBodProcurement.note || "Không có ghi chú."}</p>
              </div>
              <div className={styles.ticketActions}>
                <button
                  type="button"
                  onClick={() =>
                    updateProcurementStatusAction(
                      selectedBodProcurement.id,
                      "REJECTED",
                      `Đã từ chối yêu cầu nhập #${selectedBodProcurement.id}.`,
                    )
                  }
                  disabled={loading}
                >
                  Từ chối yêu cầu
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateProcurementStatusAction(
                      selectedBodProcurement.id,
                      "BOD_APPROVED",
                      `Đã duyệt yêu cầu nhập #${selectedBodProcurement.id}.`,
                    );
                    const firstItem = selectedBodProcurement.items?.[0];
                    setImportForm((current) => ({
                      ...current,
                      warehouseId: String(selectedBodProcurement.warehouse?.id || current.warehouseId || ""),
                      supplierId: String(selectedBodProcurement.supplier?.id || current.supplierId || ""),
                      productId: String(firstItem?.product?.id || current.productId || ""),
                      quantity: String(firstItem?.quantity || current.quantity || "1"),
                      note: selectedBodProcurement.note || current.note || "",
                    }));
                    setActiveId("operations");
                  }}
                  disabled={loading}
                >
                  Duyệt và tạo đơn NCC
                </button>
              </div>
              <div className={styles.emptyBox}>
                Bước tiếp theo: sau khi bấm &quot;Duyệt và tạo đơn NCC&quot;, hệ thống chuyển sang màn tạo phiếu nhập NCC với dữ liệu đã điền sẵn để tiếp tục xử lý.
              </div>
            </div>
          </section>
        ) : null}

        <BranchReportCards auditLogs={auditLogs} dateTime={dateTime} />
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Duyệt yêu cầu nhập từ Operations Manager</h2>
            <p>Phê duyệt hoặc từ chối các procurement đã được chuyển lên cấp điều hành.</p>
          </div>
        </div>
        <Table
          rows={pendingBodProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
            { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.map((item) => item.product?.name).filter(Boolean).join(", ") || "-" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => updateProcurementStatusAction(row.id, "BOD_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>
                    Duyệt
                  </button>
                  <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>
                    Từ chối
                  </button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt."
        />
      </section>

      <BranchReportCards auditLogs={auditLogs} dateTime={dateTime} />
    </section>
  );
}


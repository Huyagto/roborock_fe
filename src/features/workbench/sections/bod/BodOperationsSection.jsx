import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import { getFaultyStatusLabel } from "@/features/workbench/domain/statusLabels";
import {
  findSelectedProcurementOption,
  getProcurementProductId,
  getProcurementSupplierName,
} from "../procurement/model/procurementOptionModel";

function getProcurementStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "PENDING_SUPERVISOR_APPROVAL":
      return "Chờ supervisor duyệt";
    case "SUPERVISOR_APPROVED":
      return "Supervisor đã duyệt";
    case "OPS_REVIEWING":
      return "Operations đang xử lý";
    case "WAITING_BOD_APPROVAL":
      return "Chờ BOD duyệt";
    case "BOD_APPROVED":
      return "BOD đã duyệt";
    case "COMPLETED":
      return "Hoàn tất";
    case "REJECTED":
      return "Đã từ chối";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status || "-";
  }
}

export default function BodOperationsSection({
  section = "overview",
  setActiveId,
  importForm = {},
  setImportForm,
  warehouses = [],
  procurementProductOptions = [],
  procurementProductOptionMap,
  submitProcurementRequest,
  loading,
  procurementRequests = [],
  Table,
  dateTime,
  importReceipts,
  operationsFaultyRows,
  updateFaultyStatus,
  formatCountBadge,
}) {
  const procurementRows = procurementRequests
    .slice()
    .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0));
  if (section === "overview") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Trung tâm vận hành</h2>
              <p>Tách riêng từng đầu việc để BOD đi thẳng tới đúng khu xử lý, thay vì cuộn trong một màn dài.</p>
            </div>
          </div>

          <div className={styles.metricGrid}>
            <article className={styles.metricCard}>
              <span>Yêu cầu nhập đang theo dõi</span>
              <strong>{procurementRows.length}</strong>
            </article>
            <article className={styles.metricCard}>
              <span>Phiếu nhập từ nhà cung cấp</span>
              <strong>{importReceipts.length}</strong>
            </article>
            <article className={styles.metricCard}>
              <span>Case hàng lỗi</span>
              <strong>{operationsFaultyRows.length}</strong>
            </article>
          </div>

          <div className={styles.hubActionGrid}>
            <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodProcurement")}>
              <div className={styles.hubActionHead}>
                <strong>Nhập hàng từ nhà cung cấp</strong>
                <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(procurementRows.length) || "0"}</span>
              </div>
              <span>Theo dõi yêu cầu bổ sung hàng đã được duyệt và phương án mua từ nhà cung cấp.</span>
            </button>

            <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodImports")}>
              <div className={styles.hubActionHead}>
                <strong>Phiếu nhập từ nhà cung cấp</strong>
                <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeCool}`}>{formatCountBadge(importReceipts.length) || "0"}</span>
              </div>
              <span>Tạo phiếu nhập hàng từ nhà cung cấp và xem lịch sử các phiếu nhập đã phát sinh.</span>
            </button>

            <button type="button" className={styles.hubActionCard} onClick={() => setActiveId?.("bodFaulty")}>
              <div className={styles.hubActionHead}>
                <strong>Hàng lỗi điều hành</strong>
                <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(operationsFaultyRows.length) || "0"}</span>
              </div>
              <span>Xử lý các case hàng lỗi được Operations Manager chuyển lên cấp điều hành.</span>
            </button>
          </div>
        </section>
      </section>
    );
  }

  if (section === "procurement") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch sử yêu cầu nhập nội bộ</h2>
              <p>Tra cứu phiếu từ Warehouse qua Supervisor, Operations và BOD. Việc gửi đơn cho NCC được xử lý ở tab Đơn mua nhà cung cấp.</p>
            </div>
          </div>
          <Table
            rows={procurementRows}
            columns={[
              { key: "id", label: "Mã", render: (row) => `#${row.id}` },
              { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
              { key: "status", label: "Trạng thái", render: (row) => getProcurementStatusLabel(row.status) },
              { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
              { key: "createdAt", label: "Tạo lúc", render: (row) => (row.createdAt ? dateTime(row.createdAt) : "-") },
            ]}
            emptyText="Chưa có yêu cầu nhập nội bộ."
          />
        </section>
      </section>
    );
  }

  if (section === "imports") {
    const selectedProcurementOption = findSelectedProcurementOption({
      productId: importForm.productId,
      procurementProductOptions,
      procurementProductOptionMap,
    });
    const selectedSupplierName = getProcurementSupplierName(selectedProcurementOption);

    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo phiếu nhập hàng từ nhà cung cấp</h2>
              <p>Tạo phiếu ghi nhận hàng thực nhận từ nhà cung cấp, tách biệt với danh sách yêu cầu đang chờ xử lý.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho cần nhập
              <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                ))}
              </select>
            </label>
            <label>
              Sản phẩm
              <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                <option value="">Chọn sản phẩm</option>
                {procurementProductOptions.map((option) => {
                  const productId = getProcurementProductId(option);

                  return (
                    <option key={productId} value={productId}>
                      {option.product?.name || option.name || "Sản phẩm"}
                      {option.product?.sku ? ` (${option.product.sku})` : ""}
                    </option>
                  );
                })}
              </select>
            </label>
            <label>
              Nhà cung cấp của sản phẩm
              <div className={styles.inventorySummary}>
                <span>Nhà cung cấp</span>
                <strong>{selectedSupplierName}</strong>
              </div>
            </label>
            <label>
              Số lượng
              <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
            </label>
            <label className={styles.fullSpan}>
              Ghi chú
              <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi rõ nhu cầu nhập cấp công ty và nhà cung cấp dự kiến." />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={() => submitProcurementRequest("Đã tạo phiếu nhập hàng từ nhà cung cấp.")} disabled={loading}>Tạo phiếu nhập hàng</button>
            </div>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch sử phiếu nhập từ nhà cung cấp</h2>
              <p>Danh sách các phiếu nhập kho đã thực sự được tạo từ nhà cung cấp.</p>
            </div>
          </div>
          <Table
            rows={importReceipts}
            columns={[
              { key: "id", label: "Phiếu nhập", render: (row) => `#${row.id}` },
              { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
              { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
              { key: "createdAt", label: "Nhập lúc", render: (row) => (row.createdAt ? dateTime(row.createdAt) : "-") },
            ]}
            emptyText="Chưa có phiếu nhập kho nào."
          />
        </section>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Hàng lỗi cấp điều hành</h2>
            <p>Khu riêng cho các case hàng lỗi để BOD xử lý mà không bị trộn với yêu cầu nhập hàng hoặc phiếu nhập kho.</p>
          </div>
        </div>
        <Table
          rows={operationsFaultyRows}
          columns={[
            { key: "id", label: "Case", render: (row) => `#${row.id}` },
            { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "quantity", label: "SL" },
              { key: "status", label: "Trạng thái", render: (row) => getFaultyStatusLabel(row.status) },
            { key: "reporter", label: "Báo cáo bởi", render: (row) => row.reporter?.fullName || "-" },
            {
              key: "actions",
              label: "Phương án",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "WARRANTY")} disabled={loading || row.status === "WARRANTY"}>Gửi NCC</button>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "DISPOSAL")} disabled={loading || row.status === "DISPOSAL"}>Tiêu hủy</button>
                  <button type="button" onClick={() => updateFaultyStatus(row.id, "RESOLVED")} disabled={loading || row.status === "RESOLVED"}>Hoàn tất</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có case hàng lỗi nào cần điều hành xử lý."
        />
      </section>
    </section>
  );
}

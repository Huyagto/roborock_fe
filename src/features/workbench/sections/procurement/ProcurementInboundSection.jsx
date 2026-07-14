import { useMemo } from "react";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

function getSelectedProductSupplierName({ importForm, procurementProductOptions, procurementProductOptionMap }) {
  const selectedOption =
    procurementProductOptions.find((option) => {
      const optionProductId = String(option.productId || option.product?.id || option.id || "");
      return optionProductId === String(importForm.productId || "");
    }) || procurementProductOptionMap.get(String(importForm.productId || ""));

  return (
    selectedOption?.supplierName ||
    selectedOption?.supplier?.name ||
    selectedOption?.product?.supplier?.name ||
    "Chưa gắn NCC"
  );
}

function ProductSelect({ importForm, setImportForm, procurementProductOptions }) {
  return (
    <select
      value={importForm.productId}
      onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}
    >
      {procurementProductOptions.map((option) => {
        const productId = String(option.productId || option.product?.id || option.id || "");

        return (
          <option key={productId} value={productId}>
            {option.product?.name || option.name || "Sản phẩm"}
            {option.product?.sku ? ` (${option.product.sku})` : ""}
          </option>
        );
      })}
    </select>
  );
}

export function ProcurementProductFields({ importForm, setImportForm, warehouses, procurementProductOptions, procurementProductOptionMap }) {
  return (
    <>
      <label>
        Kho yêu cầu
        <select
          value={importForm.warehouseId}
          onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}
        >
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.branch.name} / {warehouse.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        NCC của sản phẩm
        <div className={styles.inventorySummary}>
          <span>Nhà cung cấp</span>
          <strong>{getSelectedProductSupplierName({ importForm, procurementProductOptions, procurementProductOptionMap })}</strong>
        </div>
      </label>
      <label>
        Sản phẩm
        <ProductSelect importForm={importForm} setImportForm={setImportForm} procurementProductOptions={procurementProductOptions} />
      </label>
      <label>
        Số lượng
        <input
          type="number"
          min="1"
          value={importForm.quantity}
          onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))}
        />
      </label>
      <label className={styles.fullSpan}>
        Ghi chú
        <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} />
      </label>
    </>
  );
}

export function BranchReportCards({ auditLogs, dateTime }) {
  const branchReportLogs = useMemo(
    () =>
      auditLogs
        .filter((item) => String(item.action || "").includes("branch-report"))
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    [auditLogs],
  );

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Báo cáo tổng hợp từ manager</h2>
          <p>Các báo cáo và đề xuất gửi lên được tổng hợp trong lịch sử để điều hành rà soát lại quyết định.</p>
        </div>
      </div>
      <div className={styles.listCards}>
        {branchReportLogs.map((item) => (
          <article key={item.id} className={styles.ticketCard}>
            <div className={styles.ticketTop}>
              <strong>{item.description || "Báo cáo manager"}</strong>
              <span>{item.user?.email || "-"}</span>
            </div>
            <p>{item.action}</p>
            <div className={styles.ticketMeta}>
              <span>{dateTime(item.createdAt)}</span>
            </div>
          </article>
        ))}
        {!branchReportLogs.length ? <div className={styles.emptyBox}>Chưa có báo cáo manager nào được ghi nhận.</div> : null}
      </div>
    </section>
  );
}

export default function ProcurementInboundSection({
  approvedProcurementRows,
  importReceipts,
  Table,
  dateTime,
}) {
  const [view, setView] = useTaskView(["approved", "history"], "approved");
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng nhập kho"
        items={[
          { id: "approved", label: `Chờ tiếp nhận (${approvedProcurementRows.length})` },
          { id: "history", label: `Lịch sử nhập kho (${importReceipts.length})` },
        ]}
        onSelect={setView}
      />

      {view === "approved" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập đã được duyệt</h2>
            <p>Xác nhận nhập kho cho các procurement request đã được phê duyệt.</p>
          </div>
        </div>
        <div className={styles.listCards}>
          {approvedProcurementRows.map((request) => {
            return (
              <article key={request.id} className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Yêu cầu #{request.id}</strong>
                  <span>{request.status}</span>
                </div>
                <p>
                  {request.warehouse?.branch?.name || "-"} / {request.warehouse?.name || "-"} • {request.items?.length || 0} mặt hàng
                </p>
                <div className={styles.ticketMeta}>
                  <span>{request.supplier?.name || "Chưa gắn NCC"}</span>
                  <span>{dateTime(request.bodApprovedAt || request.createdAt)}</span>
                </div>
                <div className={styles.emptyBox}>
                  Đơn mua nhà cung cấp đã được tạo. Tiếp tục tại Trung tâm quy trình → Đơn mua &amp; nhận hàng để ghi số thực nhận, kiểm tra chất lượng rồi mới ghi sổ tồn kho.
                </div>
              </article>
            );
          })}
          {!approvedProcurementRows.length ? <div className={styles.emptyBox}>Chưa có yêu cầu nhập nào chờ warehouse xác nhận.</div> : null}
        </div>
      </section> : null}

      {view === "history" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử nhập kho</h2>
            <p>Dữ liệu lịch sử chỉ dùng để tra cứu. Nhập hàng mới phải đi qua đơn mua, kiểm đếm và QC.</p>
          </div>
        </div>
        <Table
          rows={importReceipts}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
            { key: "supplier", label: "NCC", render: (row) => row.supplier.name },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có phiếu nhập."
        />
      </section> : null}
    </section>
  );
}

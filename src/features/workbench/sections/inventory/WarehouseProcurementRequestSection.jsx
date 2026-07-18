import { useState } from "react";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import useTaskView from "@/shared/hooks/useTaskView";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import {
  findSelectedProcurementOption,
  getProcurementProductId,
  getProcurementSupplierName,
} from "../procurement/model/procurementOptionModel";

function getWarehouseAvailableQuantity(option, warehouseId) {
  return Number(option?.availableQuantityByWarehouse?.[String(warehouseId)] || 0);
}

function normalizeProductSearch(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function matchesProductSearch(option, query) {
  const normalizedQuery = normalizeProductSearch(query);
  if (!normalizedQuery) return true;
  const product = option.product || option;
  return normalizeProductSearch(`${product.name || ""} ${product.sku || ""}`).includes(normalizedQuery);
}

function getSelectableOptions(options, selectedIds, currentProductId, warehouseId) {
  return options
    .filter((option) => {
      const optionProductId = getProcurementProductId(option);
      return optionProductId === String(currentProductId) || !selectedIds.has(optionProductId);
    })
    .sort((left, right) => {
      const quantityDiff = getWarehouseAvailableQuantity(left, warehouseId) - getWarehouseAvailableQuantity(right, warehouseId);
      if (quantityDiff !== 0) return quantityDiff;
      return String(left.product?.name || left.name || "").localeCompare(String(right.product?.name || right.name || ""), "vi");
    });
}

function renderRequestSummary(row) {
  return (row.items || [])
    .slice(0, 2)
    .map((item) => `${item.product?.name || "Sản phẩm"} x${item.quantity || 0}`)
    .join(", ") || "-";
}

export default function WarehouseProcurementRequestSection({
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  addImportItem,
  removeImportItem,
  updateImportItem,
  submitSupervisorProcurementRequest,
  procurementRequests,
  Table,
  dateTime,
  loading,
}) {
  const [view, setView] = useTaskView(["list", "create"]);
  const [productSearches, setProductSearches] = useState({});
  const selectedIds = new Set(
    (importForm.items || [])
      .map((item) => String(item.productId || ""))
      .filter(Boolean),
  );

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng yêu cầu nhập kho"
        items={[
          { id: "list", label: `Lịch sử yêu cầu (${procurementRequests.length})` },
          { id: "create", label: "Tạo yêu cầu" },
        ]}
        onSelect={setView}
      />
      {view === "create" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập kho</h2>
            <p>Warehouse gửi yêu cầu bổ sung hàng cho kho chi nhánh. Supervisor duyệt trước, sau đó Operations quyết định điều chuyển nội bộ hay trình BOD nhập hàng.</p>
          </div>
        </div>
        <div className={`${styles.formGrid} ${styles.warehouseProcurementForm}`}>
          <label>
            Kho cần nhập
            <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.branch.name} / {warehouse.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ghi chú
            <textarea
              value={importForm.note}
              onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))}
              placeholder="Ví dụ: kho chi nhánh sắp hết hàng, đã kiểm tra không còn nguồn điều phối nội bộ."
            />
          </label>

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Sản phẩm cần nhập</h3>
              </div>
              <button type="button" onClick={addImportItem} disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}>
                Thêm sản phẩm
              </button>
            </div>

            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => {
                const currentProductId = String(item.productId || "");
                const rowSelectedIds = new Set([...selectedIds].filter((id) => id !== currentProductId));
                const selectableOptions = getSelectableOptions(
                  procurementProductOptions,
                  rowSelectedIds,
                  currentProductId,
                  importForm.warehouseId,
                );
                const productSearch = productSearches[index] || "";
                const matchingOptions = selectableOptions.filter((option) => matchesProductSearch(option, productSearch));
                const filteredOptions = selectableOptions.filter((option) => (
                  getProcurementProductId(option) === currentProductId
                  || matchingOptions.includes(option)
                ));
                const productMeta = findSelectedProcurementOption({
                  productId: currentProductId,
                  procurementProductOptions,
                  procurementProductOptionMap,
                });

                return (
                  <article key={`warehouse-procurement-${index}`} className={styles.lineItemCard}>
                    <div className={`${styles.transferLineGrid} ${styles.warehouseProcurementLine}`}>
                      <label>
                        Sản phẩm
                        <div className={styles.productSearchSelect}>
                          <input
                            type="search"
                            value={productSearch}
                            aria-label={`Tìm sản phẩm dòng ${index + 1}`}
                            placeholder="Tìm theo tên hoặc SKU"
                            onChange={(event) => setProductSearches((current) => ({ ...current, [index]: event.target.value }))}
                          />
                          <select
                            value={item.productId}
                            aria-label={`Chọn sản phẩm dòng ${index + 1}`}
                            onChange={(event) => {
                              updateImportItem(index, "productId", event.target.value);
                              setProductSearches((current) => ({ ...current, [index]: "" }));
                            }}
                          >
                            <option value="">Chọn sản phẩm</option>
                            {filteredOptions.map((option) => {
                              const productId = getProcurementProductId(option);

                              return (
                                <option key={productId} value={productId}>
                                  {option.product?.name || option.name || "Sản phẩm"}
                                  {option.product?.sku ? ` (${option.product.sku})` : ""}
                                  {` — Tồn: ${getWarehouseAvailableQuantity(option, importForm.warehouseId)}`}
                                </option>
                              );
                            })}
                            {productSearch && !matchingOptions.length ? <option value="" disabled>Không tìm thấy sản phẩm</option> : null}
                          </select>
                        </div>
                      </label>
                      <label>
                        Tồn khả dụng
                        <div className={styles.inventorySummary}>
                          <span>Tại kho đang chọn</span>
                          <strong>{getWarehouseAvailableQuantity(productMeta, importForm.warehouseId)}</strong>
                        </div>
                      </label>
                      <label>
                        Nhà cung cấp
                        <div className={styles.inventorySummary}>
                          <span>NCC</span>
                          <strong>{getProcurementSupplierName(productMeta)}</strong>
                        </div>
                      </label>
                      <label>
                        Số lượng
                        <input type="number" min="1" value={item.quantity} onChange={(event) => updateImportItem(index, "quantity", event.target.value)} />
                      </label>
                      <div className={styles.formActions}>
                        <button type="button" onClick={() => removeImportItem(index)} disabled={loading || (importForm.items || []).length === 1}>
                          Xóa dòng
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={submitSupervisorProcurementRequest} disabled={loading}>
              Gửi supervisor duyệt
            </button>
          </div>
        </div>
      </section> : null}

      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử yêu cầu nhập kho</h2>
            <p>Theo dõi từng yêu cầu để biết đang ở bước supervisor, Operations hay đã trình BOD.</p>
          </div>
        </div>
        <Table
          rows={procurementRequests}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            { key: "summary", label: "Chi tiết", render: (row) => renderRequestSummary(row) },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          ]}
          emptyText="Chưa có yêu cầu nhập kho nào."
        />
      </section> : null}
    </section>
  );
}

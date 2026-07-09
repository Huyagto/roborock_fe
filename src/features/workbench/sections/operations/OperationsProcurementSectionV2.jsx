import styles from "../../views/RoleWorkbenchPage.module.css";
import {
  findSelectedProcurementOption,
  getProcurementProductId,
  getProcurementSupplierName,
} from "../../utils/procurementOptionHelpers";

function getSelectableOptions(options, selectedIds, currentProductId) {
  return options.filter((option) => {
    const optionProductId = getProcurementProductId(option);
    return optionProductId === String(currentProductId) || !selectedIds.has(optionProductId);
  });
}

function renderRequestSummary(row) {
  return (
    (row.items || [])
      .slice(0, 2)
      .map((item) => `${item.product?.name || "Sản phẩm"} x${item.quantity || 0}`)
      .join(", ") || "-"
  );
}

function getRequestSupplierName(request, procurementProductOptions, procurementProductOptionMap) {
  if (request?.supplier?.name) return request.supplier.name;

  const firstProductId = request?.items?.[0]?.product?.id || request?.items?.[0]?.productId;
  if (!firstProductId) return "OPS/BOD bổ sung sau";

  const option = findSelectedProcurementOption({
    productId: firstProductId,
    procurementProductOptions,
    procurementProductOptionMap,
  });
  const supplierName = getProcurementSupplierName(option);

  return supplierName === "ChÆ°a gáº¯n NCC" ? "OPS/BOD bổ sung sau" : supplierName;
}

export default function OperationsProcurementSectionV2({
  operationsProcurementRows,
  Table,
  loading,
  updateProcurementStatusAction,
  importForm,
  setImportForm,
  warehouses,
  procurementProductOptions,
  procurementProductOptionMap,
  submitProcurementRequest,
  addImportItem,
  removeImportItem,
  updateImportItem,
}) {
  const selectedIds = new Set(
    (importForm.items || [])
      .map((item) => String(item.productId || ""))
      .filter(Boolean),
  );

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập từ supervisor</h2>
            <p>OPS xem đủ thông tin của từng yêu cầu, quyết định điều phối nội bộ hoặc trình BOD khi cần nhập mới.</p>
          </div>
        </div>
        <Table
          rows={operationsProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "warehouse",
              label: "Kho yêu cầu",
              render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
            },
            { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
            {
              key: "supplier",
              label: "Nhà cung cấp",
              render: (row) => getRequestSupplierName(row, procurementProductOptions, procurementProductOptionMap),
            },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            { key: "summary", label: "Chi tiết", render: (row) => renderRequestSummary(row) },
            { key: "status", label: "Trạng thái" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => {
                const normalizedStatus = String(row.status || "").toUpperCase();
                return (
                  <div className={styles.inlineActions}>
                    {normalizedStatus === "SUPERVISOR_APPROVED" ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateProcurementStatusAction(
                            row.id,
                            "OPS_REVIEWING",
                            `Đã nhận xử lý yêu cầu nhập #${row.id}.`,
                          )
                        }
                        disabled={loading}
                      >
                        Nhận xử lý
                      </button>
                    ) : null}
                    {["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(normalizedStatus) ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateProcurementStatusAction(
                              row.id,
                              "WAITING_BOD_APPROVAL",
                              `Đã chuyển yêu cầu nhập #${row.id} lên BOD để phê duyệt.`,
                            )
                          }
                          disabled={loading}
                        >
                          Trình BOD
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)
                          }
                          disabled={loading}
                        >
                          Từ chối
                        </button>
                      </>
                    ) : null}
                  </div>
                );
              },
            },
          ]}
          emptyText="Chưa có yêu cầu nhập hàng nào cần OPS xử lý."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo yêu cầu nhập gửi BOD</h2>
            <p>Dùng khi OPS đã kiểm tra và xác nhận không thể điều phối nội bộ giữa các chi nhánh.</p>
          </div>
        </div>

        <div className={styles.formGrid}>
          <label>
            Kho cần nhập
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

          <div className={styles.fullSpan}>
            <div className={styles.panelHeader}>
              <div>
                <h3>Sản phẩm cần nhập</h3>
                <p>Nhà cung cấp sẽ hiển thị theo từng dòng sản phẩm. Nếu chưa map được, OPS/BOD có thể bổ sung sau.</p>
              </div>
              <button
                type="button"
                onClick={addImportItem}
                disabled={loading || procurementProductOptions.length <= (importForm.items || []).length}
              >
                Thêm sản phẩm
              </button>
            </div>

            <div className={styles.lineItemList}>
              {(importForm.items || []).map((item, index) => {
                const currentProductId = String(item.productId || "");
                const rowSelectedIds = new Set([...selectedIds].filter((id) => id !== currentProductId));
                const selectableOptions = getSelectableOptions(procurementProductOptions, rowSelectedIds, currentProductId);
                const productMeta = findSelectedProcurementOption({
                  productId: currentProductId,
                  procurementProductOptions,
                  procurementProductOptionMap,
                });
                const supplierName = getProcurementSupplierName(productMeta);

                return (
                  <article key={`ops-procurement-${index}`} className={styles.lineItemCard}>
                    <div className={styles.transferLineGrid}>
                      <label>
                        Sản phẩm
                        <select
                          value={item.productId}
                          onChange={(event) => updateImportItem(index, "productId", event.target.value)}
                        >
                          <option value="">Chọn sản phẩm</option>
                          {selectableOptions.map((option) => {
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
                        Nhà cung cấp
                        <div className={styles.inventorySummary}>
                          <span>Nhà cung cấp theo sản phẩm</span>
                          <strong>{supplierName === "ChÆ°a gáº¯n NCC" ? "OPS/BOD bổ sung sau" : supplierName}</strong>
                        </div>
                      </label>

                      <label>
                        Số lượng
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) => updateImportItem(index, "quantity", event.target.value)}
                        />
                      </label>

                      <div className={styles.formActions}>
                        <button
                          type="button"
                          onClick={() => removeImportItem(index)}
                          disabled={loading || (importForm.items || []).length === 1}
                        >
                          Xóa dòng
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <label className={styles.fullSpan}>
            Ghi chú
            <textarea
              value={importForm.note}
              onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))}
              placeholder="Ghi rõ vì sao không thể điều phối nội bộ và cần trình BOD."
            />
          </label>

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={() => submitProcurementRequest("Đã tạo yêu cầu nhập hàng gửi BOD.")}
              disabled={loading}
            >
              Tạo yêu cầu gửi BOD
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}

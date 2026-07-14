import { useEffect } from "react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function InventorySection({
  mode = "default",
  inventoryScopeLabel,
  inventorySearch,
  setInventorySearch,
  setInventoryPage,
  inventoryBranchId,
  setInventoryBranchId,
  setInventoryWarehouseId,
  branches,
  inventoryWarehouseId,
  inventoryWarehouseOptions,
  inventorySummaryRows,
  pagedInventoryRows,
  dateTime,
  setSelectedInventoryId,
  Table,
  PaginationControls,
  safeInventoryPage,
  inventoryTotalPages,
  pageSize,
  selectedInventoryRow,
  inventoryHistoryRows,
}) {
  const isOperationsTotal = mode === "operations-total";
  const isScopedInventory = Boolean(inventoryBranchId || inventoryWarehouseId);
  const outOfStockRows = inventorySummaryRows.filter((row) => Number(row.availableQuantity || 0) <= 0).slice(0, 6);
  const lowStockRows = inventorySummaryRows
    .filter((row) => {
      const quantity = Number(row.availableQuantity || 0);
      return quantity > 0 && quantity <= 5;
    })
    .slice(0, 6);

  useEffect(() => {
    if (!selectedInventoryRow) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedInventoryId("");
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedInventoryRow, setSelectedInventoryId]);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{isOperationsTotal ? "Tồn kho tổng" : "Tồn kho"}</h2>
            <p>
              {isOperationsTotal
                ? isScopedInventory
                  ? `Đang xem tồn kho theo phạm vi: ${inventoryScopeLabel}. Bạn vẫn có thể đổi sang chi nhánh khác hoặc quay về toàn hệ thống bất cứ lúc nào.`
                  : "Đang xem tổng tồn kho toàn hệ thống. Bạn có thể đổi sang từng chi nhánh để xem đúng số tồn theo phạm vi đã chọn."
                : `${inventoryScopeLabel}. Chọn chi nhánh và kho để xem đúng SKU đang có trong phạm vi cần kiểm tra.`}
            </p>
          </div>
        </div>

        <div className={styles.inventoryToolbar}>
          <label>
            Tìm SKU / sản phẩm
            <input
              value={inventorySearch}
              onChange={(event) => {
                setInventorySearch(event.target.value);
                setInventoryPage(1);
              }}
              placeholder="Nhập tên sản phẩm hoặc SKU"
            />
          </label>

          <label>
            Chi nhánh
            <select
              value={inventoryBranchId}
              onChange={(event) => {
                setInventoryBranchId(event.target.value);
                setInventoryWarehouseId("");
                setInventoryPage(1);
              }}
            >
              {isOperationsTotal ? <option value="">Tổng kho toàn hệ thống</option> : null}
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Kho của chi nhánh
            <select
              value={inventoryWarehouseId}
              onChange={(event) => {
                setInventoryWarehouseId(event.target.value);
                setInventoryPage(1);
              }}
              disabled={!inventoryBranchId}
            >
              <option value="">Tất cả kho trong chi nhánh</option>
              {inventoryWarehouseOptions.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.inventorySummary}>
            <span>SKU hiển thị</span>
            <strong>{inventorySummaryRows.length}</strong>
          </div>

          <div className={styles.inventorySummary}>
            <span>Khả dụng</span>
            <strong>{inventorySummaryRows.reduce((sum, row) => sum + Number(row.availableQuantity || 0), 0)}</strong>
          </div>
        </div>

        {!isOperationsTotal ? (
          <div className={styles.inventoryDetailHint}>
            Chọn &quot;Xem&quot; để mở chi tiết SKU ngay tại đây. Bấm ra ngoài hoặc nhấn `Esc` để đóng.
          </div>
        ) : isScopedInventory ? (
          <div className={styles.inventoryDetailHint}>
            Bạn đang xem số tồn theo phạm vi đã chọn. Đổi chi nhánh hoặc xóa bộ lọc để quay lại số tổng toàn hệ thống.
          </div>
        ) : null}

        {outOfStockRows.length || lowStockRows.length ? (
          <div className={styles.listCards}>
            {outOfStockRows.length ? (
              <article className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Cảnh báo hết hàng</strong>
                  <span>{outOfStockRows.length} SKU</span>
                </div>
                <p>{outOfStockRows.map((row) => row.product?.name || row.product?.sku || "SKU").join(", ")}</p>
              </article>
            ) : null}

            {lowStockRows.length ? (
              <article className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Cảnh báo gần hết hàng</strong>
                  <span>{lowStockRows.length} SKU</span>
                </div>
                <p>
                  {lowStockRows.map((row) => `${row.product?.name || row.product?.sku || "SKU"} (${row.availableQuantity})`).join(", ")}
                </p>
              </article>
            ) : null}
          </div>
        ) : null}

        <Table
          rows={pagedInventoryRows}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
            ...(isOperationsTotal && isScopedInventory ? [] : [{ key: "scope", label: "Phạm vi" }]),
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "faultyQuantity", label: "Lỗi" },
            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
            ...(!isOperationsTotal
              ? [
                  {
                    key: "actions",
                    label: "Chi tiết",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        <ViewDetailsButton
                          label={`Xem chi tiết SKU ${row.product?.sku || row.id}`}
                          onClick={() =>
                            setSelectedInventoryId((current) => (String(current) === String(row.id) ? "" : String(row.id)))
                          }
                        />
                      </div>
                    ),
                  },
                ]
              : []),
          ]}
          emptyText="Chưa có tồn kho trong phạm vi này."
        />

        <PaginationControls
          page={safeInventoryPage}
          totalPages={inventoryTotalPages}
          totalItems={inventorySummaryRows.length}
          pageSize={pageSize}
          onPageChange={setInventoryPage}
        />
      </section>

      {!isOperationsTotal && selectedInventoryRow ? (
        <div className={styles.auditLogModalOverlay} onClick={() => setSelectedInventoryId("")} role="presentation">
          <section
            className={styles.auditLogModal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="inventory-detail-title"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="inventory-detail-title">Chi tiết SKU</h2>
                <p>
                  {selectedInventoryRow.product?.name} ({selectedInventoryRow.product?.sku})
                </p>
              </div>
              <button
                type="button"
                className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
                onClick={() => setSelectedInventoryId("")}
                aria-label="Đóng chi tiết SKU"
              >
                ×
              </button>
            </div>

            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Khả dụng</span>
                <strong>{selectedInventoryRow.availableQuantity}</strong>
                <p>Tồn khả dụng trong phạm vi đang lọc</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Hàng lỗi</span>
                <strong>{selectedInventoryRow.faultyQuantity}</strong>
                <p>Số lượng đang cách ly hoặc lỗi</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Cập nhật</span>
                <strong>{dateTime(selectedInventoryRow.updatedAt)}</strong>
                <p>{selectedInventoryRow.scope}</p>
              </div>
            </div>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Lịch sử nhập / xuất / tồn</h2>
                  <p>Theo dõi biến động kho theo SKU đang chọn và kho đang lọc.</p>
                </div>
              </div>
              <Table
                rows={inventoryHistoryRows}
                columns={[
                  { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
                  { key: "type", label: "Loại giao dịch" },
                  { key: "product", label: "SKU", render: (row) => `${row.product?.name || "-"} (${row.product?.sku || "-"})` },
                  {
                    key: "warehouse",
                    label: "Kho",
                    render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
                  },
                  { key: "quantity", label: "Số lượng" },
                  { key: "creator", label: "Thực hiện", render: (row) => row.creator?.fullName || "-" },
                ]}
                emptyText="Chưa có lịch sử biến động kho trong phạm vi này."
              />
            </section>
          </section>
        </div>
      ) : null}
    </section>
  );
}

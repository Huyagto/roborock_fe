import styles from "../../views/RoleWorkbenchPage.module.css";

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
  selectedInventoryId,
  Table,
  PaginationControls,
  safeInventoryPage,
  inventoryTotalPages,
  pageSize,
  selectedInventoryRow,
  inventoryHistoryRows,
}) {
  const isOperationsTotal = mode === "operations-total";
  const outOfStockRows = inventorySummaryRows.filter((row) => Number(row.availableQuantity || 0) <= 0).slice(0, 6);
  const lowStockRows = inventorySummaryRows.filter((row) => {
    const quantity = Number(row.availableQuantity || 0);
    return quantity > 0 && quantity <= 5;
  }).slice(0, 6);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{isOperationsTotal ? "Ton kho tong" : "Ton kho"}</h2>
            <p>
              {isOperationsTotal
                ? "Danh sach tong hop SKU tren toan he thong. Man nay chi giu bang tong de Operations doc nhanh va ra quyet dinh."
                : `${inventoryScopeLabel}. Chon chi nhanh va kho de xem dung SKU dang co trong pham vi can kiem tra.`}
            </p>
          </div>
        </div>
        <div className={styles.inventoryToolbar}>
          <label>
            Tim SKU / san pham
            <input
              value={inventorySearch}
              onChange={(event) => {
                setInventorySearch(event.target.value);
                setInventoryPage(1);
              }}
              placeholder="Nhap ten san pham hoac SKU"
            />
          </label>
          {!isOperationsTotal ? (
            <>
              <label>
                Chi nhanh
                <select
                  value={inventoryBranchId}
                  onChange={(event) => {
                    setInventoryBranchId(event.target.value);
                    setInventoryWarehouseId("");
                    setInventoryPage(1);
                  }}
                >
                  <option value="">Tong kho toan he thong</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Kho cua chi nhanh
                <select
                  value={inventoryWarehouseId}
                  onChange={(event) => {
                    setInventoryWarehouseId(event.target.value);
                    setInventoryPage(1);
                  }}
                  disabled={!inventoryBranchId}
                >
                  <option value="">Tat ca kho trong chi nhanh</option>
                  {inventoryWarehouseOptions.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
            </>
          ) : null}
          <div className={styles.inventorySummary}>
            <span>SKU hien thi</span>
            <strong>{inventorySummaryRows.length}</strong>
          </div>
          <div className={styles.inventorySummary}>
            <span>Kha dung</span>
            <strong>{inventorySummaryRows.reduce((sum, row) => sum + Number(row.availableQuantity || 0), 0)}</strong>
          </div>
        </div>
        {!isOperationsTotal ? (
          <div className={styles.inventoryDetailHint}>
            Chon `Xem` de mo chi tiet SKU va lich su nhap/xuat tuong ung ngay ben duoi.
          </div>
        ) : null}
        {outOfStockRows.length || lowStockRows.length ? (
          <div className={styles.listCards}>
            {outOfStockRows.length ? (
              <article className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Canh bao het hang</strong>
                  <span>{outOfStockRows.length} SKU</span>
                </div>
                <p>{outOfStockRows.map((row) => row.product?.name || row.product?.sku || "SKU").join(", ")}</p>
              </article>
            ) : null}
            {lowStockRows.length ? (
              <article className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>Canh bao gan het hang</strong>
                  <span>{lowStockRows.length} SKU</span>
                </div>
                <p>{lowStockRows.map((row) => `${row.product?.name || row.product?.sku || "SKU"} (${row.availableQuantity})`).join(", ")}</p>
              </article>
            ) : null}
          </div>
        ) : null}
        <Table
          rows={pagedInventoryRows}
          columns={[
            { key: "product", label: "San pham", render: (row) => `${row.product.name} (${row.product.sku})` },
            ...(isOperationsTotal ? [] : [{ key: "scope", label: "Pham vi" }]),
            { key: "availableQuantity", label: "Kha dung" },
            { key: "faultyQuantity", label: "Loi" },
            { key: "updatedAt", label: "Cap nhat", render: (row) => dateTime(row.updatedAt) },
            ...(!isOperationsTotal ? [{
              key: "actions",
              label: "Chi tiet",
              render: (row) => (
                <button
                  type="button"
                  className={styles.secondaryActionButton}
                  onClick={() => setSelectedInventoryId(String(row.id))}
                >
                  {String(selectedInventoryId) === String(row.id) ? "Dang xem" : "Xem"}
                </button>
              ),
            }] : []),
          ]}
          emptyText="Chua co ton kho trong pham vi nay."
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
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Chi tiet SKU</h2>
              <p>{selectedInventoryRow.product?.name} ({selectedInventoryRow.product?.sku})</p>
            </div>
          </div>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Kha dung</span>
              <strong>{selectedInventoryRow.availableQuantity}</strong>
              <p>Ton kha dung trong pham vi dang loc</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Hang loi</span>
              <strong>{selectedInventoryRow.faultyQuantity}</strong>
              <p>So luong dang cach ly / loi</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Cap nhat</span>
              <strong>{dateTime(selectedInventoryRow.updatedAt)}</strong>
              <p>{selectedInventoryRow.scope}</p>
            </div>
          </div>
        </section>
      ) : null}

      {!isOperationsTotal ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lich su nhap / xuat / ton</h2>
              <p>Theo doi bien dong kho theo SKU dang chon va kho dang loc.</p>
            </div>
          </div>
          <Table
            rows={inventoryHistoryRows}
            columns={[
              { key: "createdAt", label: "Thoi gian", render: (row) => dateTime(row.createdAt) },
              { key: "type", label: "Loai giao dich" },
              { key: "product", label: "SKU", render: (row) => `${row.product?.name || "-"} (${row.product?.sku || "-"})` },
              { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "quantity", label: "So luong" },
              { key: "creator", label: "Thuc hien", render: (row) => row.creator?.fullName || "-" },
            ]}
            emptyText="Chua co lich su bien dong kho trong pham vi nay."
          />
        </section>
      ) : null}
    </section>
  );
}

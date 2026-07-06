import styles from "../../views/RoleWorkbenchPage.module.css";

export default function OperationsBranchInventorySection({ operationsBranchInventoryRows, Table, dateTime }) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tồn kho theo chi nhánh</h2>
            <p>Mỗi chi nhánh là một dòng riêng để xem nhanh số kho, số SKU, tồn khả dụng và hàng lỗi.</p>
          </div>
        </div>
        <Table
          rows={operationsBranchInventoryRows}
          columns={[
            { key: "branchName", label: "Chi nhánh" },
            { key: "warehouseCount", label: "Số kho" },
            { key: "skuCount", label: "SKU" },
            { key: "availableQuantity", label: "Khả dụng" },
            { key: "faultyQuantity", label: "Hàng lỗi" },
            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
          ]}
          emptyText="Chưa có dữ liệu tồn kho theo chi nhánh."
        />
      </section>
    </section>
  );
}


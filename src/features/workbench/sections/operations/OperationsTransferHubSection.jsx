import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import TransferRequestForm from "../inventory/transfers/TransferRequestForm";
import TransferDiscrepancyPanel from "../inventory/transfers/TransferDiscrepancyPanel";
import OperationsTransferQueue from "./OperationsTransferQueue";
import supplyStyles from "./SupplyWorkspace.module.css";

export default function OperationsTransferHubSection({
  transferForm,
  setTransferForm,
  warehouses,
  transferDestinationWarehouses,
  transferSourceProductOptions,
  transferSourceProductOptionMap,
  submitTransfer,
  loading,
  operationsTransferAvailabilityRows,
  transfers,
  Table,
  PaginationControls,
  dateTime,
  updateTransferStatus,
  addTransferItem,
  removeTransferItem,
  updateTransferItem,
}) {
  const [view, setView] = useTaskView(["queue", "create"], "queue");
  const destinations = Array.isArray(transferDestinationWarehouses)
    ? transferDestinationWarehouses
    : warehouses;

  if (view === "create") {
    return (
      <section className={styles.stack}>
        <TransferRequestForm
          form={transferForm}
          setForm={setTransferForm}
          warehouses={warehouses}
          destinations={destinations}
          productOptions={transferSourceProductOptions}
          productMap={transferSourceProductOptionMap}
          loading={loading}
          onSubmit={submitTransfer}
          onCancel={() => setView("queue")}
          onAdd={addTransferItem}
          onRemove={removeTransferItem}
          onUpdate={updateTransferItem}
        />

        <details className={supplyStyles.disclosure}>
          <summary>Nguồn hàng liên chi nhánh</summary>
          <div className={supplyStyles.disclosureBody}>
            <Table
              rows={operationsTransferAvailabilityRows}
              columns={[
                { key: "branchName", label: "Chi nhánh còn hàng" },
                { key: "availableQuantity", label: "Khả dụng" },
                { key: "faultyQuantity", label: "Hàng lỗi" },
                { key: "warehouses", label: "Kho hiện có" },
              ]}
              emptyText="Chọn sản phẩm để xem nguồn hàng khả dụng."
            />
          </div>
        </details>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <OperationsTransferQueue
        transfers={transfers}
        Table={Table}
        PaginationControls={PaginationControls}
        dateTime={dateTime}
        loading={loading}
        updateTransferStatus={updateTransferStatus}
        onCreate={() => setView("create")}
      />
      <TransferDiscrepancyPanel transfers={transfers} isOperations loading={loading} />
    </section>
  );
}

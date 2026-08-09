import { PaginationControls, Table } from "@/shared/ui/admin/AdminDataTable";
import FaultyRepairsSection from "../ui/FaultyRepairsSection";
import InventorySection from "../ui/InventorySection";
import InboundQueueSection from "../ui/InboundQueueSection";
import OutboundQueueSection from "../ui/OutboundQueueSection";
import StocktakingSection from "../ui/StocktakingSection";
import TransferHistorySection from "@/features/transfers/components/TransferHistorySection";
import WarehouseProcurementRequestSection from "@/features/procurement/ui/WarehouseProcurementRequestSection";

export const INVENTORY_SECTION_IDS = new Set(["inventory", "outboundQueue", "inboundQueue", "transferCreate", "transferHistory", "stocktake", "faulty", "repairs"]);

export default function InventoryWorkbenchRenderer(props) {
  const { activeId, can } = props;
  if (activeId === "inventory") return <InventorySection {...props} Table={Table} PaginationControls={PaginationControls} />;
  if (activeId === "outboundQueue") return <OutboundQueueSection {...props} />;
  if (activeId === "inboundQueue") return <InboundQueueSection {...props} />;
  if (activeId === "transferCreate") return <WarehouseProcurementRequestSection {...props} Table={Table} />;
  if (activeId === "transferHistory") return <TransferHistorySection {...props} Table={Table} PaginationControls={PaginationControls} canApproveTransfer={can("workflow.approve")} />;
  if (activeId === "stocktake") return <StocktakingSection {...props} Table={Table} canCreateStocktake={can("stocktake.create")} canEditStocktake={can("stocktake.create") || can("stocktake.update")} canApproveStocktaking={can("workflow.approve")} />;
  return <FaultyRepairsSection {...props} Table={Table} can={can} canCreateRepair={can("repair.create")} canUpdateRepair={can("repair.update")} canReceiveFromTech={can("after_sales.receive")} canCreateSupplierReturn={can("supplier_return.create")} />;
}

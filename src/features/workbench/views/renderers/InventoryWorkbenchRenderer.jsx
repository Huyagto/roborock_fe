import { PaginationControls, Table } from "@/features/workbench/components/WorkbenchPrimitives";
import FaultyRepairsSection from "@/features/workbench/sections/inventory/FaultyRepairsSection";
import InventorySection from "@/features/workbench/sections/inventory/InventorySection";
import InboundQueueSection from "@/features/workbench/sections/inventory/InboundQueueSection";
import OutboundQueueSection from "@/features/workbench/sections/inventory/OutboundQueueSection";
import StocktakingSection from "@/features/workbench/sections/inventory/StocktakingSection";
import TransferHistorySection from "@/features/workbench/sections/inventory/TransferHistorySection";
import WarehouseProcurementRequestSection from "@/features/workbench/sections/inventory/WarehouseProcurementRequestSection";

export const INVENTORY_SECTION_IDS = new Set(["inventory", "outboundQueue", "inboundQueue", "transferCreate", "transferHistory", "stocktake", "faulty", "repairs"]);

export default function InventoryWorkbenchRenderer(props) {
  const { activeId, can } = props;
  if (activeId === "inventory") return <InventorySection {...props} Table={Table} PaginationControls={PaginationControls} />;
  if (activeId === "outboundQueue") return <OutboundQueueSection {...props} />;
  if (activeId === "inboundQueue") return <InboundQueueSection {...props} />;
  if (activeId === "transferCreate") return <WarehouseProcurementRequestSection {...props} Table={Table} />;
  if (activeId === "transferHistory") return <TransferHistorySection {...props} Table={Table} PaginationControls={PaginationControls} canApproveTransfer={can("workflow.approve")} />;
  if (activeId === "stocktake") return <StocktakingSection {...props} Table={Table} canCreateStocktake={can("stocktake.create")} canApproveStocktaking={can("workflow.approve")} />;
  return <FaultyRepairsSection {...props} Table={Table} can={can} canCreateRepair={can("repair.create")} canUpdateRepair={can("repair.update")} canReceiveFromTech={can("after_sales.receive")} canCreateSupplierReturn={can("supplier_return.create")} />;
}

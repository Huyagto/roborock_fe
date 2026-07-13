import { PaginationControls, Table } from "@/features/workbench/components/WorkbenchPrimitives";
import PosOrdersSection from "@/features/workbench/sections/pos/PosOrdersSection";
import AfterSalesSection from "@/features/workbench/sections/service/AfterSalesSection";
import OnlineOrdersSection from "@/features/workbench/sections/service/OnlineOrdersSection";

export const ORDER_SECTION_IDS = new Set(["posOrders", "orders", "onlineOrders", "tickets"]);

export default function OrderWorkbenchRenderer(props) {
  if (["posOrders", "orders"].includes(props.activeId)) {
    return <PosOrdersSection {...props} Table={Table} PaginationControls={PaginationControls} />;
  }
  if (props.activeId === "onlineOrders") return <OnlineOrdersSection {...props} Table={Table} />;
  return <AfterSalesSection {...props} Table={Table} />;
}

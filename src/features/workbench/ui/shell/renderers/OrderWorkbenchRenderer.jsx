import { Table } from "@/shared/ui/admin/AdminDataTable";
import PosOrdersRenderer from "@/features/pos/components/PosOrdersRenderer";
import AfterSalesSection from "@/features/customer-care/components/AfterSalesSection";
import OnlineOrdersSection from "@/features/customer-care/components/OnlineOrdersSection";

export const ORDER_SECTION_IDS = new Set(["posOrders", "orders", "onlineOrders", "tickets"]);

export default function OrderWorkbenchRenderer(props) {
  if (["posOrders", "orders"].includes(props.activeId)) {
    return <PosOrdersRenderer {...props} />;
  }
  if (props.activeId === "onlineOrders") return <OnlineOrdersSection {...props} Table={Table} />;
  return <AfterSalesSection {...props} Table={Table} />;
}

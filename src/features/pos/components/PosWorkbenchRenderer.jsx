import { PaginationControls } from "@/shared/ui/admin/AdminDataTable";
import PosCheckoutSection from "@/features/pos/ui/PosCheckoutSection";

export const POS_CHECKOUT_SECTION_IDS = new Set(["sales", "checkout"]);

export default function PosWorkbenchRenderer(props) {
  return <PosCheckoutSection {...props} PaginationControls={PaginationControls} />;
}

import { PaginationControls } from "@/features/workbench/components/WorkbenchPrimitives";
import PosCheckoutSection from "@/features/workbench/sections/pos/PosCheckoutSection";

export const POS_CHECKOUT_SECTION_IDS = new Set(["sales", "checkout"]);

export default function PosWorkbenchRenderer(props) {
  return <PosCheckoutSection {...props} PaginationControls={PaginationControls} />;
}

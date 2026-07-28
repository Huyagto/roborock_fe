import {
  PaginationControls,
  Table,
} from "@/shared/ui/admin/AdminDataTable";
import PosOrdersSection from "@/features/pos/ui/PosOrdersSection";

export default function PosOrdersRenderer(props) {
  return (
    <PosOrdersSection
      {...props}
      Table={Table}
      PaginationControls={PaginationControls}
    />
  );
}

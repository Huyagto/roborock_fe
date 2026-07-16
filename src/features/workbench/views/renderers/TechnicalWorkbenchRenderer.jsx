import { Table } from "@/features/workbench/components/WorkbenchPrimitives";
import TechWorkbenchSection from "@/features/workbench/sections/tech/TechWorkbenchSection";
import TechnicalWalkInRepairSection from "@/features/workbench/sections/tech/TechnicalWalkInRepairSection";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export const TECHNICAL_SECTION_IDS = new Set(["diagnostics", "quality"]);

export default function TechnicalWorkbenchRenderer(props) {
  if (props.activeId === "quality") {
    return (
      <section className={styles.stack}>
        <TechnicalWalkInRepairSection setMessage={props.setMessage} />
        <WorkflowDomainSection domain="afterSales" title="Đơn bảo hành cần xử lý" description="Kiểm tra bảo hành và tạo đề nghị sửa có phí bên ngoài ngay trong chi tiết hồ sơ khi sản phẩm hết hoặc không đủ điều kiện bảo hành." can={props.can} roleName="TECHNICAL_STAFF" setMessage={props.setMessage} />
        <TechWorkbenchSection {...props} Table={Table} />
      </section>
    );
  }
  return <TechWorkbenchSection {...props} Table={Table} />;
}

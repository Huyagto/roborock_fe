import { Table } from "@/features/workbench/components/WorkbenchPrimitives";
import TechWorkbenchSection from "@/features/workbench/sections/tech/TechWorkbenchSection";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export const TECHNICAL_SECTION_IDS = new Set(["diagnostics", "quality"]);

export default function TechnicalWorkbenchRenderer(props) {
  if (props.activeId === "quality") {
    return (
      <section className={styles.stack}>
        <WorkflowDomainSection domain="afterSales" title="Đơn bảo hành cần xử lý" description="Các hồ sơ đã được chuyển đến Technical để kiểm tra, sửa chữa hoặc kiểm định." can={props.can} roleName="TECHNICAL_STAFF" />
        <TechWorkbenchSection {...props} Table={Table} />
      </section>
    );
  }
  return <TechWorkbenchSection {...props} Table={Table} />;
}

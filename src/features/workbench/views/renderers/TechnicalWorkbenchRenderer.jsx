import { Table } from "@/features/workbench/components/WorkbenchPrimitives";
import TechWorkbenchSection from "@/features/workbench/sections/tech/TechWorkbenchSection";

export const TECHNICAL_SECTION_IDS = new Set(["diagnostics", "parts", "quality"]);

export default function TechnicalWorkbenchRenderer(props) {
  return <TechWorkbenchSection {...props} Table={Table} />;
}

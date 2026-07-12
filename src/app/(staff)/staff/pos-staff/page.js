import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "POS Workbench | RoboPremium", description: "Bán hàng tại quầy và quản lý đơn POS." };

export default function PosStaffPage() {
  return <RoleWorkbenchPage role="pos-staff" />;
}


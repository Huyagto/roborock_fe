import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "BOD Workbench | RoboPremium", description: "Điều hành, phê duyệt và báo cáo toàn hệ thống RoboPremium." };

export default function BodWorkbenchPage() {
  return <RoleWorkbenchPage role="bod" />;
}

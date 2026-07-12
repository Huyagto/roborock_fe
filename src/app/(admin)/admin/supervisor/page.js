import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "Supervisor Workbench | RoboPremium", description: "Giám sát nhân sự, doanh thu và quy trình chi nhánh." };

export default function SupervisorPage() {
  return <RoleWorkbenchPage role="supervisor" />;
}

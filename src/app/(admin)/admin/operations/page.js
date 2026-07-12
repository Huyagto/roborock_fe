import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "Operations Workbench | RoboPremium", description: "Điều phối kho, mua hàng và vận hành RoboPremium." };

export default function OperationsPage() {
  return <RoleWorkbenchPage role="operations" />;
}

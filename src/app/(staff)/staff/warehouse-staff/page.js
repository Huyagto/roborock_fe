import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "Warehouse Workbench | RoboPremium", description: "Nhập, xuất, kiểm kê và chuyển kho RoboPremium." };

export default function WarehouseStaffPage() {
  return <RoleWorkbenchPage role="warehouse-staff" />;
}


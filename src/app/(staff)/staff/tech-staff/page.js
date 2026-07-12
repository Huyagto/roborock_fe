import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "Technical Workbench | RoboPremium", description: "Chẩn đoán, sửa chữa và xử lý bảo hành kỹ thuật." };

export default function TechStaffPage() {
  return <RoleWorkbenchPage role="tech-staff" />;
}


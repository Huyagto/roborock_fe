import RoleWorkbenchPage from "@/features/workbench/views/RoleWorkbenchPage";

export const metadata = { title: "Product Manager | RoboPremium", description: "Quản lý sản phẩm, danh mục và nội dung RoboPremium." };

export default function ProductManagerPage() {
  return <RoleWorkbenchPage role="product-manager" />;
}

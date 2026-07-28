import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import OrdersPage from "@/features/orders/components/orders-page/OrdersPage";

export const metadata = {
  title: "Đơn hàng của tôi | RoboPremium",
  description: "Theo dõi lịch sử và trạng thái đơn hàng của bạn.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <OrdersPage />
    </CustomerPublicPageShell>
  );
}

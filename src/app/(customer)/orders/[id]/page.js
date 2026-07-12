import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import OrderDetailPage from "@/features/customer/orders/OrderDetailPage/OrderDetailPage";

export const metadata = {
  title: "Chi tiết đơn hàng | RoboPremium",
  description: "Xem chi tiết và trạng thái giao hàng của đơn hàng.",
};

export default async function Page({ params }) {
  const { id } = await params;
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <OrderDetailPage orderId={id} />
    </CustomerPublicPageShell>
  );
}

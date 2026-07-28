import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import OrderDetailPage from "@/features/orders/components/order-detail-page/OrderDetailPage";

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

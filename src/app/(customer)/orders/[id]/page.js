import OrderDetailPage from "@/features/customer/orders/OrderDetailPage";

export const metadata = {
  title: "Chi tiết đơn hàng | RoboPremium",
  description: "Xem chi tiết và trạng thái giao hàng của đơn hàng.",
};

export default async function Page({ params }) {
  const { id } = await params;
  return <OrderDetailPage orderId={id} />;
}

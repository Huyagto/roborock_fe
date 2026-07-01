import OrdersPage from "@/features/customer/orders/OrdersPage";

export const metadata = {
  title: "Đơn hàng của tôi | RoboPremium",
  description: "Theo dõi lịch sử và trạng thái đơn hàng của bạn.",
};

export default function Page() {
  return <OrdersPage />;
}

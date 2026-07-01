import PaymentSuccessPage from "@/features/customer/payment-success/PaymentSuccessPage";

export const metadata = {
  title: "Thanh toán thành công | RoboPremium",
  description: "Đơn hàng của bạn đã được xác nhận thành công.",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  return <PaymentSuccessPage initialOrderId={params?.orderId || params?.id || ""} />;
}

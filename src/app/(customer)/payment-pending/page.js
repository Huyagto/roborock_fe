import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import PaymentPendingPage from "@/features/customer/payment-pending/PaymentPendingPage/PaymentPendingPage";

export const metadata = {
  title: "Đang xác nhận đơn hàng | RoboPremium",
  description: "Chúng tôi đang xác nhận đơn hàng của bạn.",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <PaymentPendingPage initialOrderId={params?.orderId || params?.id || ""} />
    </CustomerPublicPageShell>
  );
}

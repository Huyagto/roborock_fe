import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import PaymentPendingPage from "@/features/customer/payment-pending/payment-pending-page/PaymentPendingPage";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Đang xác nhận đơn hàng | RoboPremium",
  description: "Chúng tôi đang xác nhận đơn hàng của bạn.",
};

export default async function Page({ searchParams }) {
  const params = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <PaymentPendingPage initialOrderId={params?.orderId || params?.id || ""} />
    </CustomerPublicPageShell>
  );
}

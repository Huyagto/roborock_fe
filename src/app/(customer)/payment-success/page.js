import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import PaymentSuccessPage from "@/features/payment/components/success/payment-success-page/PaymentSuccessPage";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Thanh toán thành công | RoboPremium",
  description: "Đơn hàng của bạn đã được xác nhận thành công.",
};

export default async function Page({ searchParams }) {
  const params = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <PaymentSuccessPage initialOrderId={params?.orderId || params?.id || ""} />
    </CustomerPublicPageShell>
  );
}

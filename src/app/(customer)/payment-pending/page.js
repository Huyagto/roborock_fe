import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import PaymentPendingPage from "@/features/payment/components/pending/payment-pending-page/PaymentPendingPage";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Đang xác nhận thanh toán | RoboPremium",
  description: "Chúng tôi đang xác nhận giao dịch của bạn.",
};

export default async function Page({ searchParams }) {
  const params = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <PaymentPendingPage initialAttemptId={params?.attemptId || params?.id || ""} />
    </CustomerPublicPageShell>
  );
}

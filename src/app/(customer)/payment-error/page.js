import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import PaymentErrorPage from "@/features/payment/components/error/payment-error-page/PaymentErrorPage";

export const metadata = {
  title: "Payment Unsuccessful | RoboPremium",
  description: "We couldn't process your transaction. Please try another payment method.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <PaymentErrorPage />
    </CustomerPublicPageShell>
  );
}

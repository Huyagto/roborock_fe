import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import PaymentErrorPage from "@/features/customer/payment-error/PaymentErrorPage/PaymentErrorPage";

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

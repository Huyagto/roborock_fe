import PaymentErrorPage from "@/features/customer/payment-error/PaymentErrorPage";

export const metadata = {
  title: "Payment Unsuccessful | RoboPremium",
  description: "We couldn't process your transaction. Please try another payment method.",
};

export default function Page() {
  return <PaymentErrorPage />;
}

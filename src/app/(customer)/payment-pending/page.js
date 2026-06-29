import PaymentPendingPage from "@/features/customer/payment-pending/PaymentPendingPage/PaymentPendingPage";

export const metadata = {
  title: "Verifying Payment | RoboPremium",
  description: "We are verifying your payment. This usually takes less than 2 minutes.",
};

export default function Page() {
  return <PaymentPendingPage />;
}

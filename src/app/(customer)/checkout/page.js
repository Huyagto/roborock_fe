import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CheckoutPage from "@/features/customer/checkout/CheckoutPage/CheckoutPage";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CheckoutPage />
    </CustomerPublicPageShell>
  );
}

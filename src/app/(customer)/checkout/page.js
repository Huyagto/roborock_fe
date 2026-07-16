import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CheckoutPage from "@/features/customer/checkout/checkout-page/CheckoutPage";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CheckoutPage />
    </CustomerPublicPageShell>
  );
}

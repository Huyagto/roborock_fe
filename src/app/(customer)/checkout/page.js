import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CheckoutPage from "@/features/checkout/components/checkout-page/CheckoutPage";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CheckoutPage />
    </CustomerPublicPageShell>
  );
}

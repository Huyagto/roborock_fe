import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CartPage from "@/features/customer/cart/CartPage/CartPage";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CartPage />
    </CustomerPublicPageShell>
  );
}

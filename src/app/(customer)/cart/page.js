import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CartPage from "@/features/cart/components/cart-page/CartPage";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CartPage />
    </CustomerPublicPageShell>
  );
}

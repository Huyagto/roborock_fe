import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CartPage from "@/features/customer/cart/cart-page/CartPage";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <CartPage />
    </CustomerPublicPageShell>
  );
}

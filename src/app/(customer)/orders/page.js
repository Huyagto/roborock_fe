import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import OrdersPage from "@/features/customer/orders/OrdersPage";

export const metadata = {
  title: "ÄÆ¡n hÃ ng cá»§a tÃ´i | RoboPremium",
  description: "Theo dÃµi lá»‹ch sá»­ vÃ  tráº¡ng thÃ¡i Ä‘Æ¡n hÃ ng cá»§a báº¡n.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <OrdersPage />
    </CustomerPublicPageShell>
  );
}

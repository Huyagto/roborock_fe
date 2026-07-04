import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import OrderDetailPage from "@/features/customer/orders/OrderDetailPage";

export const metadata = {
  title: "Chi tiáº¿t Ä‘Æ¡n hÃ ng | RoboPremium",
  description: "Xem chi tiáº¿t vÃ  tráº¡ng thÃ¡i giao hÃ ng cá»§a Ä‘Æ¡n hÃ ng.",
};

export default async function Page({ params }) {
  const { id } = await params;
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <OrderDetailPage orderId={id} />
    </CustomerPublicPageShell>
  );
}

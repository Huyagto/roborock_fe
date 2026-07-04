import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import SupportPage from "@/features/customer/support/SupportPage";

export const metadata = {
  title: "Há»— trá»£ khÃ¡ch hÃ ng | Roborock Vietnam",
  description: "Trung tÃ¢m há»— trá»£ khÃ¡ch hÃ ng: Ä‘Æ¡n hÃ ng, giao hÃ ng, báº£o hÃ nh vÃ  tráº£ hÃ ng.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <SupportPage />
    </CustomerPublicPageShell>
  );
}

import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import SupportPage from "@/features/customer/support/support-page/SupportPage";

export const metadata = {
  title: "Hỗ trợ khách hàng | Roborock Vietnam",
  description: "Trung tâm hỗ trợ khách hàng: gửi yêu cầu mới, theo dõi xử lý service và kỹ thuật.",
};

export default async function Page({ searchParams }) {
  const layoutData = await getCustomerPublicLayoutData();
  const params = await searchParams;
  const initialTab = params?.tab === "warranty" ? "warranty" : "support";

  return (
    <CustomerPublicPageShell layoutData={layoutData} navbarAlwaysVisible>
      <SupportPage initialTab={initialTab} />
    </CustomerPublicPageShell>
  );
}

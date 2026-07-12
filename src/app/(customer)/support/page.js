import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import SupportPage from "@/features/customer/support/SupportPage/SupportPage";

export const metadata = {
  title: "Hỗ trợ khách hàng | Roborock Vietnam",
  description: "Trung tâm hỗ trợ khách hàng: gửi yêu cầu mới, theo dõi xử lý service và kỹ thuật.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <SupportPage />
    </CustomerPublicPageShell>
  );
}

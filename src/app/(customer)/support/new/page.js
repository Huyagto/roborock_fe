import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import SupportRequestPage from "@/features/customer/support/support-request-page/SupportRequestPage";

export const metadata = {
  title: "Tạo yêu cầu hỗ trợ | Roborock Vietnam",
  description: "Gửi yêu cầu hỗ trợ mới và tự động chuyển đúng bộ phận service hoặc kỹ thuật.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <SupportRequestPage />
    </CustomerPublicPageShell>
  );
}

import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import SupportFlowPage from "@/features/customer/support/support-flow-page/SupportFlowPage";

export const metadata = { title: "Khiếu nại | Hỗ trợ Roborock" };
export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();
  return <CustomerPublicPageShell layoutData={layoutData}><SupportFlowPage flow="complaint" /></CustomerPublicPageShell>;
}

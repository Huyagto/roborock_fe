import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import SupportFlowPage from "@/features/support/components/support-flow-page/SupportFlowPage";

export const metadata = { title: "Khiếu nại | Hỗ trợ Roborock" };
export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();
  return <CustomerPublicPageShell layoutData={layoutData}><SupportFlowPage flow="complaint" /></CustomerPublicPageShell>;
}

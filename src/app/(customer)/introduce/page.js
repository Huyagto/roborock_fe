import IntroducePageView from "@/features/customer/introduce/components/IntroducePageView";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import { getServerSections } from "@/features/content/logic/api/contentServerGateway";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";

export const metadata = {
  title: "Giới Thiệu | Roborock Vietnam",
  description:
    "Tìm hiểu về Roborock, thương hiệu robot hút bụi và máy hút bụi lau nhà với hành trình phát triển, tầm nhìn và những giá trị tạo nên sản phẩm khác biệt.",
};

export default async function GioiThieuPage() {
  const [layoutData, introduceSections] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerSections({ pageKey: "introduce" }, { next: { revalidate: 0 } }),
  ]);

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <main>
        <IntroducePageView initialSections={introduceSections} />
      </main>
    </CustomerPublicPageShell>
  );
}

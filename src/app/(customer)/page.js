import HomeSection from "@/features/customer/home/components/HomeSection";
import KhamPhaSection from "@/features/customer/home/components/KhamPhaSection";
import FeatureSection from "@/features/customer/home/components/FeatureSection";
import ShopTheLookSection from "@/features/customer/home/components/ShopTheLookSection";
import RoborockAppSection from "@/features/customer/home/components/RoborockAppSection";
import CTASection from "@/features/customer/home/components/CTASection";
import KetNoiSection from "@/features/customer/home/components/KetNoiSection";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import { getServerSections } from "@/features/content/logic/api/contentServerGateway";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import { getServerProducts } from "@/features/catalog/logic/api/catalogServerGateway";

export default async function CustomerPage() {
  const [layoutData, homeSections, homeProducts] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerSections({ pageKey: "home" }, { next: { revalidate: 0 } }),
    getServerProducts({ limit: 100 }),
  ]);
  const homeSectionMap = new Map(homeSections.map((section) => [String(section.key || `${section.pageKey}.${section.sectionKey}`), section]));

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <HomeSection initialSection={homeSectionMap.get("home.hero")} />
      <KhamPhaSection initialSection={homeSectionMap.get("home.cta")} />
      <FeatureSection initialProducts={homeProducts} />
      <ShopTheLookSection initialProducts={homeProducts} initialSection={homeSectionMap.get("home.shop-the-look")} />
      <RoborockAppSection initialSection={homeSectionMap.get("home.roborock-app")} />
      <CTASection initialProduct={homeProducts[0] || null} />
      <KetNoiSection />
    </CustomerPublicPageShell>
  );
}

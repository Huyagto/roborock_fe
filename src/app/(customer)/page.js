import HomeSection from "@/features/customer/home/HomeSection";
import KhamPhaSection from "@/features/customer/home/KhamPhaSection";
import FeatureSection from "@/features/customer/home/FeatureSection";
import ShopTheLookSection from "@/features/customer/home/ShopTheLookSection";
import RoborockAppSection from "@/features/customer/home/RoborockAppSection";
import CTASection from "@/features/customer/home/CTASection";
import KetNoiSection from "@/features/customer/home/KetNoiSection";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import { getServerSections } from "@/features/customer/content/api/contentServerApi";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import { getServerProducts } from "@/features/customer/products/api/productServerApi";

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

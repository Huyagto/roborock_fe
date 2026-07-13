import HomeSection from "@/features/customer/home/HomeSection";
import KhamPhaSection from "@/features/customer/home/KhamPhaSection";
import FeatureSection from "@/features/customer/home/FeatureSection";
import ShopTheLookSection from "@/features/customer/home/ShopTheLookSection";
import RoborockAppSection from "@/features/customer/home/RoborockAppSection";
import CTASection from "@/features/customer/home/CTASection";
import KetNoiSection from "@/features/customer/home/KetNoiSection";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import {
  getCustomerPublicLayoutData,
  getServerSections,
  getServerVideos,
  getServerProducts,
} from "@/features/customer/api/customerServerData";

export default async function CustomerPage() {
  const [layoutData, homeSections, heroVideos, homeProducts] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerSections({ pageKey: "home" }),
    getServerVideos({ sectionKey: "home.hero", limit: 1 }),
    getServerProducts({ limit: 100 }),
  ]);
  const homeSectionMap = new Map(homeSections.map((section) => [String(section.key || `${section.pageKey}.${section.sectionKey}`), section]));

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <HomeSection initialSection={homeSectionMap.get("home.hero")} initialVideo={heroVideos[0] || null} />
      <KhamPhaSection initialSection={homeSectionMap.get("home.cta")} />
      <FeatureSection initialProducts={homeProducts} />
      <ShopTheLookSection initialProducts={homeProducts} initialSection={homeSectionMap.get("home.shop-the-look")} />
      <RoborockAppSection initialSection={homeSectionMap.get("home.roborock-app")} />
      <CTASection initialProduct={homeProducts[0] || null} />
      <KetNoiSection />
    </CustomerPublicPageShell>
  );
}

import HomeSection from "@/components/home/HomeSection";
import KhamPhaSection from "@/components/home/KhamPhaSection";
import FeatureSection from "@/components/home/FeatureSection";
import ShopTheLookSection from "@/components/home/ShopTheLookSection";
import RoborockAppSection from "@/components/home/RoborockAppSection";
import CTASection from "@/components/home/CTASection";
import KetNoiSection from "@/components/home/KetNoiSection";
import CustomerNavbar from "@/components/layout/CustomerNavbar";
import CustomerFooter from "@/components/layout/CustomerFooter";

export default function CustomerPage() {
  return (
    <>
      <CustomerNavbar />
      <HomeSection />
      <KhamPhaSection />
      <FeatureSection />
      <ShopTheLookSection />
      <RoborockAppSection />
      <CTASection />
      <KetNoiSection />
      <CustomerFooter />
    </>
  );
}

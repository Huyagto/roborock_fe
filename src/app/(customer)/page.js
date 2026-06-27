import HomeSection from "@/features/customer/home/HomeSection";
import KhamPhaSection from "@/features/customer/home/KhamPhaSection";
import FeatureSection from "@/features/customer/home/FeatureSection";
import ShopTheLookSection from "@/features/customer/home/ShopTheLookSection";
import RoborockAppSection from "@/features/customer/home/RoborockAppSection";
import CTASection from "@/features/customer/home/CTASection";
import KetNoiSection from "@/features/customer/home/KetNoiSection";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";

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

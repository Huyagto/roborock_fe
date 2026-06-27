import CustomerNavbar from "@/components/layout/CustomerNavbar";
import CustomerFooter from "@/components/layout/CustomerFooter";
import IntroBannerSection from "@/components/introduce/IntroBannerSection";
import KhamPhaRoborockSection from "@/components/introduce/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/components/introduce/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/components/introduce/GiaTriCotLoiSection";
import TrichDanSection from "@/components/introduce/TrichDanSection";
import HanhTrinh10NamSection from "@/components/introduce/HanhTrinh10NamSection";
import GiaiThuongSection from "@/components/introduce/GiaiThuongSection";
import AwardLogosSection from "@/components/introduce/AwardLogosSection";
import KetNoiIntroSection from "@/components/introduce/KetNoiIntroSection";

export const metadata = {
  title: "Giới Thiệu | Roborock Vietnam",
  description:
    "Tìm hiểu về Roborock – thương hiệu robot hút bụi và lau nhà hàng đầu thế giới. Chúng tôi mang đến giải pháp dọn dẹp thông minh cho mọi gia đình.",
};

export default function GioiThieuPage() {
  return (
    <>
      <CustomerNavbar />
      <main>
        <IntroBannerSection />
        <KhamPhaRoborockSection />
        <TamNhinSuMenhSection />
        <GiaTriCotLoiSection />
         <TrichDanSection />
        <HanhTrinh10NamSection />
        <GiaiThuongSection />
        <AwardLogosSection />
        <KetNoiIntroSection />
      </main>
      <CustomerFooter />
    </>
  );
}

import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import IntroBannerSection from "@/features/customer/introduce/IntroBannerSection";
import KhamPhaRoborockSection from "@/features/customer/introduce/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/features/customer/introduce/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/features/customer/introduce/GiaTriCotLoiSection";
import TrichDanSection from "@/features/customer/introduce/TrichDanSection";
import HanhTrinh10NamSection from "@/features/customer/introduce/HanhTrinh10NamSection";
import GiaiThuongSection from "@/features/customer/introduce/GiaiThuongSection";
import AwardLogosSection from "@/features/customer/introduce/AwardLogosSection";
import KetNoiIntroSection from "@/features/customer/introduce/KetNoiIntroSection";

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

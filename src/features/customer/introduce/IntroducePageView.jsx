"use client";

import IntroBannerSection from "@/features/customer/introduce/IntroBannerSection";
import KhamPhaRoborockSection from "@/features/customer/introduce/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/features/customer/introduce/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/features/customer/introduce/GiaTriCotLoiSection";
import TrichDanSection from "@/features/customer/introduce/TrichDanSection";
import HanhTrinh10NamSection from "@/features/customer/introduce/HanhTrinh10NamSection";
import GiaiThuongSection from "@/features/customer/introduce/GiaiThuongSection";
import AwardLogosSection from "@/features/customer/introduce/AwardLogosSection";
import KetNoiIntroSection from "@/features/customer/introduce/KetNoiIntroSection";

export default function IntroducePageView() {
  return (
    <>
      <IntroBannerSection />
      <KhamPhaRoborockSection />
      <TamNhinSuMenhSection />
      <GiaTriCotLoiSection />
      <TrichDanSection />
      <HanhTrinh10NamSection />
      <GiaiThuongSection />
      <AwardLogosSection />
      <KetNoiIntroSection />
    </>
  );
}

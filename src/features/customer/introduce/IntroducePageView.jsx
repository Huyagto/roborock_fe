"use client";

import { useMemo } from "react";
import { useSections } from "@/features/customer/api/customerData";
import IntroBannerSection from "@/features/customer/introduce/IntroBannerSection/IntroBannerSection";
import KhamPhaRoborockSection from "@/features/customer/introduce/KhamPhaRoborockSection/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/features/customer/introduce/TamNhinSuMenhSection/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/features/customer/introduce/GiaTriCotLoiSection/GiaTriCotLoiSection";
import TrichDanSection from "@/features/customer/introduce/TrichDanSection/TrichDanSection";
import HanhTrinh10NamSection from "@/features/customer/introduce/HanhTrinh10NamSection/HanhTrinh10NamSection";
import GiaiThuongSection from "@/features/customer/introduce/GiaiThuongSection/GiaiThuongSection";
import AwardLogosSection from "@/features/customer/introduce/AwardLogosSection/AwardLogosSection";
import KetNoiIntroSection from "@/features/customer/introduce/KetNoiIntroSection/KetNoiIntroSection";

export default function IntroducePageView({ initialSections = null }) {
  const { data: fetchedSections = [] } = useSections(initialSections ? {} : { pageKey: "introduce" }, initialSections);
  const sections = initialSections || fetchedSections;
  const sectionMap = useMemo(
    () => new Map(sections.map((section) => [String(section.key || `${section.pageKey}.${section.sectionKey}`), section])),
    [sections],
  );

  return (
    <>
      <IntroBannerSection section={sectionMap.get("introduce.hero")} />
      <KhamPhaRoborockSection section={sectionMap.get("introduce.story")} />
      <TamNhinSuMenhSection />
      <GiaTriCotLoiSection section={sectionMap.get("introduce.core-values")} />
      <TrichDanSection />
      <HanhTrinh10NamSection section={sectionMap.get("introduce.timeline")} />
      <GiaiThuongSection />
      <AwardLogosSection section={sectionMap.get("introduce.award-logos")} />
      <KetNoiIntroSection />
    </>
  );
}

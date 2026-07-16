"use client";

import { useMemo } from "react";
import { useSections } from "@/features/customer/content/hooks/useContentData";
import IntroBannerSection from "@/features/customer/introduce/intro-banner-section/IntroBannerSection";
import KhamPhaRoborockSection from "@/features/customer/introduce/kham-pha-roborock-section/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/features/customer/introduce/tam-nhin-su-menh-section/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/features/customer/introduce/gia-tri-cot-loi-section/GiaTriCotLoiSection";
import TrichDanSection from "@/features/customer/introduce/trich-dan-section/TrichDanSection";
import HanhTrinh10NamSection from "@/features/customer/introduce/hanh-trinh10-nam-section/HanhTrinh10NamSection";
import GiaiThuongSection from "@/features/customer/introduce/giai-thuong-section/GiaiThuongSection";
import AwardLogosSection from "@/features/customer/introduce/award-logos-section/AwardLogosSection";
import KetNoiIntroSection from "@/features/customer/introduce/ket-noi-intro-section/KetNoiIntroSection";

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

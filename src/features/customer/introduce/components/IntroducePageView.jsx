"use client";

import { useMemo } from "react";
import { useSections } from "@/features/content/logic/hooks/useContentData";
import IntroBannerSection from "@/features/customer/introduce/components/intro-banner-section/IntroBannerSection";
import KhamPhaRoborockSection from "@/features/customer/introduce/components/kham-pha-roborock-section/KhamPhaRoborockSection";
import TamNhinSuMenhSection from "@/features/customer/introduce/components/tam-nhin-su-menh-section/TamNhinSuMenhSection";
import GiaTriCotLoiSection from "@/features/customer/introduce/components/gia-tri-cot-loi-section/GiaTriCotLoiSection";
import TrichDanSection from "@/features/customer/introduce/components/trich-dan-section/TrichDanSection";
import HanhTrinh10NamSection from "@/features/customer/introduce/components/hanh-trinh10-nam-section/HanhTrinh10NamSection";
import GiaiThuongSection from "@/features/customer/introduce/components/giai-thuong-section/GiaiThuongSection";
import AwardLogosSection from "@/features/customer/introduce/components/award-logos-section/AwardLogosSection";
import KetNoiIntroSection from "@/features/customer/introduce/components/ket-noi-intro-section/KetNoiIntroSection";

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

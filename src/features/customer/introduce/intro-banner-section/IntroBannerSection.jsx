"use client";

import { useSection } from "@/features/customer/content/hooks/useContentData";
import Image from "next/image";
import styles from "./IntroBannerSection.module.css";

export default function IntroBannerSection({ section: initialSection = null }) {
  const { data: fetchedSection, status } = useSection(initialSection ? "" : "introduce.hero");
  const section = initialSection || fetchedSection;
  const image = section?.imageUrl || section?.desktopImageUrl || section?.heroImageUrl || "";

  if (status === "ready" && !section) return null;
  if (!section) return null;

  return (
    <section className={styles.bannerSection} data-content-section="introduce.hero">
      {image ? (
        <Image
          src={image}
          alt={section.title || "Gioi Thieu Roborock"}
          className={styles.bannerImage}
          width={1920}
          height={720}
          sizes="100vw"
          priority
        />
      ) : null}
      <div className={styles.pageWidth}>
        <div className={styles.bannerBox}>
          <h1 className={styles.bannerTitle}>{section.title || "Gioi thieu"}</h1>
        </div>
      </div>
    </section>
  );
}

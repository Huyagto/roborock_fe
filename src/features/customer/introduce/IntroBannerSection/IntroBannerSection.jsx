"use client";

import { useSection } from "@/features/customer/api/customerData";
import styles from "./IntroBannerSection.module.css";

export default function IntroBannerSection() {
  const { data: section, status } = useSection("introduce.intro-banner");
  const image = section?.imageUrl || section?.desktopImageUrl || section?.heroImageUrl || "";

  if (status === "ready" && !section) return null;
  if (!section) return null;

  return (
    <section className={styles.bannerSection}>
      {image ? <img
        src={image}
        alt="Giới Thiệu Roborock"
        className={styles.bannerImage}
      /> : null}
      <div className={styles.pageWidth}>
        <div className={styles.bannerBox}>
          <h1 className={styles.bannerTitle}>{section.title || "Gioi thieu"}</h1>
        </div>
      </div>
    </section>
  );
}

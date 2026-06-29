"use client";

import { useSections } from "@/features/customer/api/customerData";
import styles from "./AwardLogosSection.module.css";


export default function AwardLogosSection() {
  const { data: sections = [], status } = useSections({ pageKey: "introduce" });
  const logos = sections
    .filter((section) => String(section.sectionKey || "") === "award-logos")
    .map((section) => ({
      src: section.imageUrl || section.desktopImageUrl || section.heroImageUrl || "",
      alt: section.title || section.alt || "Award",
      size: Number(section.width || 100),
    }))
    .filter((logo) => logo.src);

  if (status === "ready" && !logos.length) return null;
  if (!logos.length) return null;

  return (
    <section className={styles.section}>
      <div className={styles.logoList}>
        <div className={styles.marqueeTrack}>
          {[...logos, ...logos].map((logo, index) => (
            <div key={index} className={styles.logoItem}>
              <img
                src={logo.src}
                alt={logo.alt}
                width={logo.size}
                height={logo.size}
                className={styles.logoImage}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

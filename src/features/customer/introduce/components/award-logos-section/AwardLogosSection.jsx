"use client";

import { useSections } from "@/features/content/logic/hooks/useContentData";
import Image from "next/image";
import styles from "../../styles/award-logos-section/AwardLogosSection.module.css";

export default function AwardLogosSection({ section: initialSection = null }) {
  const { data: sections = [], status } = useSections(
    initialSection ? {} : { pageKey: "introduce" },
    initialSection ? [initialSection] : null,
  );
  const logoSection =
    initialSection ||
    sections.find(
      (section) =>
        String(section.key || "") === "introduce.award-logos" || String(section.sectionKey || "") === "award-logos",
    );
  const logos = (Array.isArray(logoSection?.items) ? logoSection.items : [])
    .map((item) => ({
      src: item.imageUrl || item.thumbUrl || "",
      alt: item.alt || item.title || "Award",
      size: Number(item.width || 100),
    }))
    .filter((logo) => logo.src);

  if (status === "ready" && !logos.length) return null;
  if (!logos.length) return null;

  return (
    <section className={styles.section} data-content-section="introduce.award-logos">
      <div className={styles.logoList}>
        <div className={styles.marqueeTrack}>
          {[...logos, ...logos].map((logo, index) => (
            <div key={index} className={styles.logoItem}>
              <Image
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

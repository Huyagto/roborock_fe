"use client";

import styles from "./ReadMoreSection.module.css";
import Image from "next/image";
import { useSection } from "@/features/customer/api/customerData";


export default function ReadMoreSection({ initialSection = null } = {}) {
  const { data: fetchedSection, status } = useSection(initialSection ? "" : "products.read-more", initialSection);
  const section = initialSection || fetchedSection;

  if (status === "ready" && !section) return null;
  if (!section) return null;

  const paragraphs = String(section.description || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
  const image = section.imageUrl || section.heroImageUrl || section.desktopImageUrl || "";

  return (
    <section className={styles.section} data-content-section="products.read-more">
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.contentArea}>
            <h1 className={styles.mainTitle}>{section.title}</h1>

            {section.subtitle ? <p className={styles.introParagraph}>{section.subtitle}</p> : null}

            {section.ctaLabel ? <h2 className={styles.sectionHeading}>{section.ctaLabel}</h2> : null}

            {paragraphs.map((text, i) => (
              <p key={i} className={styles.bodyParagraph}>
                {text}
              </p>
            ))}

            {image ? <Image src={image} alt={section.title || ""} className={styles.featuredImage} width={1200} height={720} sizes="(max-width: 768px) 100vw, 900px" /> : null}
          </div>

          <a href={section.ctaHref || "#product-grid"} className={styles.readMoreLink}>
            {section.ctaText || "Xem them"}
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useSection } from "@/features/content/logic/hooks/useContentData";
import styles from "../../styles/kham-pha-roborock-section/KhamPhaRoborockSection.module.css";

const LIVE_STORY_MEDIA = {
  primary: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-4.jpg?v=1724990259&width=900",
  secondary: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-5.jpg?v=1724990373&width=900",
};

export default function KhamPhaRoborockSection({ section: initialSection = null }) {
  const { data: fetchedSection, status } = useSection(
    initialSection ? "" : "introduce.story",
    initialSection,
  );
  const section = initialSection || fetchedSection;
  const media = Array.isArray(section?.media) ? section.media : [];
  const paragraphs = Array.isArray(section?.items) ? section.items.map((item) => item?.body).filter(Boolean) : [];
  const image =
    LIVE_STORY_MEDIA.primary ||
    media.find((item) => item?.role === "primary")?.url ||
    section?.imageUrl ||
    section?.desktopImageUrl ||
    section?.heroImageUrl ||
    "";
  const secondaryImage =
    LIVE_STORY_MEDIA.secondary ||
    media.find((item) => item?.role === "secondary")?.url ||
    section?.posterUrl ||
    section?.mobileImageUrl ||
    image;

  if (status === "ready" && (!section || !image)) return null;
  if (!section || !image) return null;

  function renderParagraph(paragraph, index) {
    if (index !== 0 || !paragraph.includes("Roborock")) return paragraph;

    const [before, ...rest] = paragraph.split("Roborock");
    const after = rest.join("Roborock");

    return (
      <>
        {before}
        <a
          href="https://roborock.com"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.brandLink}
        >
          Roborock
        </a>
        {after}
      </>
    );
  }

  return (
    <section className={styles.section} data-content-section="introduce.story">
      <div className={styles.grid}>
        <div className={styles.mediaCol}>
          <div className={styles.imagePrimary}>
            <Image
              src={image}
              alt={section.title || "Roborock"}
              width={660}
              height={660}
              className={styles.imgPrimary}
            />
          </div>
          <div className={styles.imageSecondary}>
            <Image
              src={secondaryImage}
              alt={section.subtitle || section.title || "Roborock"}
              width={400}
              height={400}
              className={styles.imgSecondary}
            />
          </div>
        </div>

        <div className={styles.contentCol}>
          <h2 className={styles.heading}>
            <span className={styles.headingPlain}>Khám phá </span>
            <span className={styles.headingAccent}>
              <svg
                className={styles.accentUnderline}
                width="277"
                height="32"
                viewBox="0 0 277 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <g clipPath="url(#clip0_khampha)">
                  <path
                    d="M4.78967 28.0093C4.78967 28.0093 70.2479 -9.25004 61.0678 9.04694C51.8877 27.3439 49.0458 34.5137 87.8098 13.7044C111.359 1.0628 83.8185 26.6786 125.329 24.0172C151.048 22.3681 197.232 0.294995 272.21 10.7103"
                    stroke="#EA0029"
                    strokeWidth="7.18596"
                    strokeLinecap="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_khampha">
                    <rect width="277" height="31.9998" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              Roborock
            </span>
          </h2>

          <div className={styles.body}>
            {paragraphs.map((paragraph, index) => (
              <p key={`${section?.key || "introduce.story"}-${index}`} className={styles.paragraph}>
                {renderParagraph(paragraph, index)}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

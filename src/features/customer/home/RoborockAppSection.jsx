"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";

import { useSection } from "@/features/customer/content/hooks/useContentData";

const SLOT_CLASSES = [
  "app-photo-card--top-left",
  "app-photo-card--top-right",
  "app-photo-card--bottom-left",
  "app-photo-card--bottom-right",
];

export default function RoborockAppSection({ initialSection = null }) {
  const { data: fetchedSection } = useSection(initialSection ? "" : "home.roborock-app", initialSection);
  const section = initialSection || fetchedSection;

  const images = useMemo(
    () =>
      (section?.items || [])
        .filter((item) => item?.imageUrl)
        .slice(0, 4)
        .map((item, index) => ({
          id: item.id || item.itemKey || index,
          src: item.imageUrl,
          alt: item.alt || item.title || "Roborock App",
          caption: item.subtitle || item.title || "",
          slotClass: SLOT_CLASSES[index] || SLOT_CLASSES[SLOT_CLASSES.length - 1],
        })),
    [section?.items],
  );

  if (!section || !images.length) return null;

  return (
    <section className="roborock-app-section" id="app" data-content-section="home.roborock-app">
      <div className="app-collage-layout">
        <div className="app-text-col">
          <div className="app-heading-block">
            <h2 className="app-heading">
              <span className="app-heading-line">{section.title || "Roborock App"}</span>
              <span className="app-heading-underlined">
                <svg
                  className="app-red-stroke"
                  viewBox="0 0 444 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M7.67719 28.0098C7.67719 28.0098 112.599 -9.25014 97.8847 9.04715C83.17 27.3444 78.6148 34.5143 140.749 13.7046C178.496 1.06288 134.352 26.6791 200.888 24.0177C242.114 22.3686 316.14 0.295056 436.323 10.7105"
                    stroke="#EA0029"
                    strokeWidth="9.13717"
                    strokeLinecap="round"
                  />
                </svg>
                {section.subtitle || "Tap. Tap. Clean."}
              </span>
            </h2>
            <p className="app-description">
              {section.description ||
                "Chỉ cần chạm vào điện thoại và để robot hút bụi bắt đầu làm việc theo ý muốn của bạn. Tận hưởng trải nghiệm dọn dẹp không âu lo với Roborock App!"}
            </p>
          </div>

          <Link href={section.ctaHref || "#"} className="app-cta-btn">
            <span>{section.ctaLabel || "Trải nghiệm thử"}</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2.85712 9.99981H17.1428M11.5873 15.5554L17.1428 9.99981L11.5873 4.44434"
                stroke="#343538"
                strokeWidth="1.42857"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        <div className="app-photo-grid">
          {images.map((image) => (
            <article key={image.id} className={`app-photo-card ${image.slotClass}`}>
              <div className="app-photo-media">
                <Image src={image.src} alt={image.alt} width={720} height={900} sizes="(max-width: 768px) 80vw, 33vw" />
                <div className="app-photo-overlay" />
                {image.caption ? <p className="app-photo-caption">{image.caption}</p> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

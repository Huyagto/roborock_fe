"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import styles from "../../styles/catalog/BrandSlideshow.module.css";
import { useSections } from "@/features/content/logic/hooks/useContentData";

function PrevArrowIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M10.8108 27.5674L3.24323 19.9998L10.8108 12.4324M3.24323 19.9998H36.2162"
        stroke="white"
        strokeWidth="1.62162"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NextArrowIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M28.6486 27.5674L36.2162 19.9998L28.6486 12.4324M36.2162 19.9998H3.24323"
        stroke="white"
        strokeWidth="1.62162"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BrandSlideshow({ initialSections = null } = {}) {
  const { data: fetchedSections = [], status } = useSections(initialSections ? {} : { pageKey: "product" }, initialSections);
  const sections = initialSections || fetchedSections;
  const slides = sections
    .filter((section) => ["brand-slideshow", "page"].includes(String(section.sectionKey || "")))
    .map((section) => ({
      src: section.imageUrl || section.desktopImageUrl || section.heroImageUrl || "",
      alt: section.title || section.alt || "Roborock",
    }))
    .filter((slide) => slide.src);
  const [current, setCurrent] = useState(0);
  const [slideStepPx, setSlideStepPx] = useState(0);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => setSlideStepPx(el.clientWidth * 0.95 + 30);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const prev = () => setCurrent((c) => Math.max(0, c - 1));
  const next = () => setCurrent((c) => Math.min(slides.length - 1, c + 1));

  if (status === "ready" && !slides.length) return null;
  if (!slides.length) return null;

  return (
    <section className={styles.section} data-content-section="product.brand-slideshow">
      <div className={styles.inner}>
        <div className={styles.slideshowWrapper} ref={wrapperRef}>
          <div
            className={styles.slideshowTrack}
            style={{ transform: slideStepPx ? `translateX(-${current * slideStepPx}px)` : "none" }}
          >
            {slides.map((slide, i) => (
              <div key={i} className={styles.slide}>
                <Image src={slide.src} alt={slide.alt} className={styles.slideImage} width={1600} height={900} sizes="(max-width: 768px) 95vw, 80vw" />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.controls}>
          <button className={styles.arrowBtn} onClick={prev} aria-label="Trang trước">
            <PrevArrowIcon />
          </button>

          <div className={styles.dots}>
            {slides.map((_, i) => (
              <button
                key={i}
                className={`${styles.dot} ${i === current ? styles.dotActive : ""}`}
                onClick={() => setCurrent(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          <button className={styles.arrowBtn} onClick={next} aria-label="Trang sau">
            <NextArrowIcon />
          </button>
        </div>
      </div>
    </section>
  );
}

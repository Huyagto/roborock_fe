"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { listBranches } from "@/features/locations/logic/api/locationsGateway";

import { mapBranchToGallerySlide } from "../../logic/storeBranchViewModel";
import styles from "../../styles/showroom-gallery-section/ShowroomGallerySection.module.css";

function getInitialSlides(initialBranches = []) {
  return Array.isArray(initialBranches)
    ? initialBranches.map(mapBranchToGallerySlide).filter(Boolean)
    : [];
}

export default function ShowroomGallerySection({ initialBranches = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [gallerySlides, setGallerySlides] = useState(() => getInitialSlides(initialBranches));

  useEffect(() => {
    if (gallerySlides.length) return undefined;

    let cancelled = false;

    listBranches()
      .then((branches) => {
        if (cancelled) return;
        setGallerySlides(branches.map(mapBranchToGallerySlide).filter(Boolean));
      })
      .catch((error) => {
        console.error("Failed to load showroom gallery", error);
        if (!cancelled) setGallerySlides([]);
      });

    return () => {
      cancelled = true;
    };
  }, [gallerySlides.length]);

  if (!gallerySlides.length) return null;

  const prev = () => {
    setActiveIndex((index) => (index - 1 + gallerySlides.length) % gallerySlides.length);
  };

  const next = () => {
    setActiveIndex((index) => (index + 1) % gallerySlides.length);
  };

  return (
    <section className={styles.gallerySection}>
      <div className={styles.galleryContainer}>
        <h2 className={styles.sectionTitle}>Khám phá showroom trực tuyến</h2>

        <div className={styles.mainSlider}>
          <button
            className={`${styles.navBtn} ${styles.navPrev}`}
            onClick={prev}
            aria-label="Ảnh trước"
          >
            ‹
          </button>

          <div className={styles.mainSlide}>
            <Image
              src={gallerySlides[activeIndex].src}
              alt={gallerySlides[activeIndex].alt}
              className={styles.mainSlideImage}
              width={1400}
              height={900}
              sizes="(max-width: 768px) 100vw, 80vw"
            />
          </div>

          <button
            className={`${styles.navBtn} ${styles.navNext}`}
            onClick={next}
            aria-label="Ảnh tiếp theo"
          >
            ›
          </button>
        </div>

        <div className={styles.thumbnailStrip}>
          {gallerySlides.map((slide, index) => (
            <button
              key={`${slide.src}-${index}`}
              className={`${styles.thumbBtn} ${index === activeIndex ? styles.thumbActive : ""}`}
              onClick={() => setActiveIndex(index)}
              aria-label={slide.alt}
            >
              <Image
                src={slide.thumb || slide.src}
                alt={slide.alt}
                className={styles.thumbImage}
                width={160}
                height={100}
                sizes="160px"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

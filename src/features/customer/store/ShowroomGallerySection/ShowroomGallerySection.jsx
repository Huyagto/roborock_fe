"use client";

import { useEffect, useState } from "react";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./ShowroomGallerySection.module.css";

const slides = [
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/bb3b7359571f42132c892146c2229b4db0a43133?width=2368",
    alt: "Roborock Showroom 1",
    thumb:
      "https://api.builder.io/api/v1/image/assets/TEMP/bb3b7359571f42132c892146c2229b4db0a43133?width=200",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/f20b434981359af19453a1c2f2df4649d724257c?width=2368",
    alt: "Roborock Showroom 2",
    thumb:
      "https://api.builder.io/api/v1/image/assets/TEMP/f20b434981359af19453a1c2f2df4649d724257c?width=200",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/3165bdc9be05fa5d35e17f1eeb25fac57491b970?width=2368",
    alt: "Roborock Showroom 3",
    thumb:
      "https://api.builder.io/api/v1/image/assets/TEMP/3165bdc9be05fa5d35e17f1eeb25fac57491b970?width=200",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/538c3f96869bc329b64e39277191531937c406aa?width=2368",
    alt: "Roborock Showroom 4",
    thumb:
      "https://api.builder.io/api/v1/image/assets/TEMP/538c3f96869bc329b64e39277191531937c406aa?width=200",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/e78ed9c02a4589498e7283741d96066df35fea17?width=2368",
    alt: "Roborock Showroom 5",
    thumb:
      "https://api.builder.io/api/v1/image/assets/TEMP/e78ed9c02a4589498e7283741d96066df35fea17?width=200",
  },
];

export default function ShowroomGallerySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [gallerySlides, setGallerySlides] = useState([]);
  const activeSlides = gallerySlides;

  const prev = () =>
    setActiveIndex((i) => (i - 1 + activeSlides.length) % activeSlides.length);
  const next = () => setActiveIndex((i) => (i + 1) % activeSlides.length);

  useEffect(() => {
    let cancelled = false;

    customerApi
      .listBranches()
      .then((branches) => {
        if (cancelled) return;
        setGallerySlides(
          branches
            .map((branch) => ({
              src: branch.imageUrl || branch.heroImageUrl || branch.thumbnailUrl || "",
              alt: branch.name || branch.title || "Roborock showroom",
              thumb: branch.thumbnailUrl || branch.imageUrl || branch.heroImageUrl || "",
            }))
            .filter((slide) => slide.src)
        );
      })
      .catch((error) => {
        console.error("Failed to load showroom gallery", error);
        if (!cancelled) setGallerySlides([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!activeSlides.length) return null;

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
            <img src={activeSlides[activeIndex].src} alt={activeSlides[activeIndex].alt} className={styles.mainSlideImage} />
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
          {activeSlides.map((slide, i) => (
            <button
              key={i}
              className={`${styles.thumbBtn} ${i === activeIndex ? styles.thumbActive : ""}`}
              onClick={() => setActiveIndex(i)}
              aria-label={slide.alt}
            >
              <img src={slide.thumb || slide.src} alt={slide.alt} className={styles.thumbImage} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

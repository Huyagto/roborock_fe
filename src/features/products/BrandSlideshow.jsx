"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./BrandSlideshow.module.css";

const SLIDES_BY_SLUG = {
  default: [
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/e76bca03f3801a9cd78261526714bbbe54774536?width=3648",
      alt: "Roborock sản phẩm làm sạch",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/803b8a64e1c8acfa50840d6e960b4c32fb6a9933?width=3648",
      alt: "Roborock robot hút bụi",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/8747ff557c6e481dcb1644e7a9a5d50a1e7246e6?width=3648",
      alt: "Roborock công nghệ làm sạch",
    },
  ],
  "robot-hut-bui": [
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/e76bca03f3801a9cd78261526714bbbe54774536?width=3648",
      alt: "Robot hút bụi Roborock Saros",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/803b8a64e1c8acfa50840d6e960b4c32fb6a9933?width=3648",
      alt: "Robot hút bụi Roborock Qrevo",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/8747ff557c6e481dcb1644e7a9a5d50a1e7246e6?width=3648",
      alt: "Robot hút bụi Roborock Q Series",
    },
  ],
  "may-hut-bui-lau-nha": [
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/6e1efbbfbc2391aeadd332453d705010adaac129?width=3648",
      alt: "Máy hút bụi lau nhà Roborock",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/803b8a64e1c8acfa50840d6e960b4c32fb6a9933?width=3648",
      alt: "Máy hút bụi lau nhà Roborock công nghệ cao",
    },
    {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/8747ff557c6e481dcb1644e7a9a5d50a1e7246e6?width=3648",
      alt: "Máy hút bụi lau nhà Roborock thiết kế hiện đại",
    },
  ],
};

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

export default function BrandSlideshow({ slug } = {}) {
  const slides = SLIDES_BY_SLUG[slug] ?? SLIDES_BY_SLUG.default;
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

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.slideshowWrapper} ref={wrapperRef}>
          <div
            className={styles.slideshowTrack}
            style={{ transform: slideStepPx ? `translateX(-${current * slideStepPx}px)` : "none" }}
          >
            {slides.map((slide, i) => (
              <div key={i} className={styles.slide}>
                <img src={slide.src} alt={slide.alt} className={styles.slideImage} />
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

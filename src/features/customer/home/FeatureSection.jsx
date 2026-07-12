"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import { motion, useReducedMotion } from "motion/react";

import { useProducts } from "@/features/customer/api/customerData";

const ArrowIcon = ({ color = "#343538" }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M2.857 10H17.143M11.587 15.556L17.143 10l-5.556-5.556"
      stroke={color}
      strokeWidth="1.42857"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function FeatureSection({ initialProducts = null }) {
  const sliderRef = useRef(null);
  const isPausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(2);
  const { data: products = [] } = useProducts({ limit: 12 }, initialProducts);
  const shouldReduceMotion = useReducedMotion();

  const visibleCollections = useMemo(
    () =>
      products
        .filter((item) => item.image)
        .map((item) => ({
          ...item,
          title: item.name,
          subtitle: [item.categoryName || item.vendor || "Roborock", item.price]
            .filter(Boolean)
            .join(" · "),
        })),
    [products],
  );

  const maxIndex = Math.max(0, visibleCollections.length - cardsPerView);
  const safeActiveIndex = clamp(activeIndex, 0, maxIndex);

  useEffect(() => {
    const element = sliderRef.current;
    if (!element) return undefined;

    const updateCardsPerView = () => {
      const width = element.clientWidth;
      if (width < 768) {
        setCardsPerView(1);
        return;
      }
      setCardsPerView(2);
    };

    updateCardsPerView();

    const observer = new ResizeObserver(() => {
      updateCardsPerView();
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = sliderRef.current;
    if (!element) return;

    const cards = element.querySelectorAll(".collection-card");
    const target = cards[safeActiveIndex];
    if (!target) return;

    element.scrollTo({
      left: target.offsetLeft,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [safeActiveIndex, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion || maxIndex <= 0) return undefined;

    const intervalId = window.setInterval(() => {
      if (isPausedRef.current || document.hidden) return;

      setActiveIndex((current) => (current >= maxIndex ? 0 : current + 1));
    }, 3200);

    return () => window.clearInterval(intervalId);
  }, [maxIndex, shouldReduceMotion]);

  const setPaused = (paused) => {
    isPausedRef.current = paused;
  };

  const navigate = (direction) => {
    setActiveIndex((current) => {
      const next = current + direction;
      if (next < 0) return maxIndex;
      if (next > maxIndex) return 0;
      return next;
    });
  };

  if (!visibleCollections.length) return null;

  return (
    <section className="collection-section" id="bo-suu-tap">
      <div className="collection-slider-wrapper">
        <div
          className="collection-slider"
          ref={sliderRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {visibleCollections.map((item) => (
            <motion.a
              key={item.id}
              href={item.href}
              className="collection-card"
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -6,
                      transition: { type: "spring", stiffness: 280, damping: 24 },
                    }
              }
            >
              <div className="collection-card__media">
                <Image
                  className="collection-card__image"
                  src={item.image}
                  alt={item.title}
                  width={438}
                  height={438}
                  sizes="(max-width: 768px) 80vw, 438px"
                />
              </div>
              <div className="collection-card__content">
                <div className="collection-card__text">
                  <p className="collection-card__title-row">
                    <span className="collection-card__title" title={item.title}>
                      {item.title}
                    </span>
                  </p>
                  <p className="collection-card__subtitle">{item.subtitle}</p>
                </div>
                <ArrowIcon />
              </div>
            </motion.a>
          ))}
        </div>

        {visibleCollections.length > cardsPerView ? (
          <>
            <div className="collection-nav">
              <button
                className="collection-nav__btn"
                onClick={() => navigate(-1)}
                aria-label="Trang trước"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M17.143 10H2.857M8.413 4.444L2.857 10l5.556 5.556"
                    stroke="#fff"
                    strokeWidth="1.42857"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                className="collection-nav__btn collection-nav__btn--next"
                onClick={() => navigate(1)}
                aria-label="Trang sau"
              >
                <ArrowIcon color="#fff" />
              </button>
            </div>

            <div className="collection-dots" aria-label="Điều hướng bộ sưu tập">
              {Array.from({ length: maxIndex + 1 }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`collection-dot${safeActiveIndex === index ? " collection-dot--active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

"use client";
import { useEffect, useRef } from "react";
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

export default function FeatureSection() {
  const sliderRef = useRef(null);
  const isPausedRef = useRef(false);
  const { data: products = [] } = useProducts({ limit: 12 });
  const collections = products
    .filter((item) => item.image)
    .map((item, index) => ({
      ...item,
      type: index === 0 ? "collection" : "series",
      title: item.name,
      subtitle: [item.categoryName || item.vendor || "Roborock", item.price].filter(Boolean).join(" · "),
    }));
  const visibleCollections = collections;

  const scroll = (dir) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * getScrollStep(el), behavior: "smooth" });
  };

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return undefined;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotionQuery.matches) return undefined;

    const intervalId = window.setInterval(() => {
      if (isPausedRef.current || document.hidden) return;

      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      const isAtEnd = el.scrollLeft >= maxScrollLeft - 8;

      if (isAtEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
        return;
      }

      el.scrollBy({ left: getScrollStep(el), behavior: "smooth" });
    }, 3200);

    return () => window.clearInterval(intervalId);
  }, []);

  const setPaused = (paused) => {
    isPausedRef.current = paused;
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
          {visibleCollections.map((item) =>
            item.type === "collection" ? (
              <a key={item.id} href={item.href} className="collection-card collection-card--hero">
                <img
                  className="collection-card__image collection-card__image--hero"
                  src={item.image}
                  alt={item.title}
                  width={438}
                  height={559}
                />
                <div className="collection-card__content collection-card__content--overlay">
                  <div className="collection-card__text">
                    <p className="collection-card__title-row">
                      <span className="collection-card__title collection-card__title--white">
                        {item.title}
                      </span>
                    </p>
                    <p className="collection-card__subtitle collection-card__subtitle--white">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowIcon color="#fff" />
                </div>
              </a>
            ) : (
              <a key={item.id} href={item.href} className="collection-card">
                <div className="collection-card__media">
                  <img
                    className="collection-card__image"
                    src={item.image}
                    alt={item.title}
                    width={438}
                    height={438}
                  />
                </div>
                <div className="collection-card__content">
                  <div className="collection-card__text">
                    <p className="collection-card__title-row">
                      <span className="collection-card__title">{item.title}</span>
                    </p>
                    <p className="collection-card__subtitle">{item.subtitle}</p>
                  </div>
                  <ArrowIcon />
                </div>
              </a>
            )
          )}
        </div>

        <div className="collection-nav">
          <button
            className="collection-nav__btn"
            onClick={() => scroll(-1)}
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
            onClick={() => scroll(1)}
            aria-label="Trang sau"
          >
            <ArrowIcon color="#fff" />
          </button>
        </div>
      </div>
    </section>
  );
}

function getScrollStep(el) {
  const firstCard = el.querySelector(".collection-card");
  if (!firstCard) return el.clientWidth * 0.8;

  const styles = window.getComputedStyle(el);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;

  return firstCard.getBoundingClientRect().width + gap;
}

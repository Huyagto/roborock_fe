"use client";
import { useEffect, useRef } from "react";

const COLLECTIONS = [
  {
    id: "bo-suu-tap",
    type: "collection",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/caab7dd0b04564be05d418848ce20c61eb35c8fe?width=876",
    title: "Bộ sưu tập",
    count: 88,
    subtitle: "Tất cả sản phẩm",
    href: "#",
  },
  {
    id: "saros-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=876",
    title: "Saros Series",
    count: 6,
    subtitle: "Robot hút bụi lau nhà",
    href: "#",
  },
  {
    id: "qrevo-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/21aece0866d66cbaab9386daf1b6ffbf16e101e1?width=876",
    title: "Qrevo Series",
    count: 16,
    subtitle: "Robot hút bụi lau nhà",
    href: "#",
  },
  {
    id: "f25-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/ca0e15f4c8f79d44caf1d90f524297d616ff3802?width=876",
    title: "F25 Series",
    count: 8,
    subtitle: "Máy hút bụi lau nhà",
    href: "#",
  },
  {
    id: "q-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/d2b335bed87c267be207fbe3176d13ac3941f9e9?width=876",
    title: "Q Series",
    count: 11,
    subtitle: "Robot hút bụi lau nhà",
    href: "#",
  },
  {
    id: "flexi-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/b7e85bf5ac9270a1be0fa790363540121e5bd99d?width=876",
    title: "Flexi Series",
    count: 2,
    subtitle: "Máy hút bụi lau nhà",
    href: "#",
  },
  {
    id: "dyad-series",
    type: "series",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/de35863146d9d35f78e1f204014a47fd120b6986?width=876",
    title: "Dyad Series",
    count: 3,
    subtitle: "Máy hút bụi lau nhà",
    href: "#",
  },
];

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
          {COLLECTIONS.map((item) =>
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
                      <sup className="collection-card__count collection-card__count--white">
                        {item.count}
                      </sup>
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
                      <sup className="collection-card__count">{item.count}</sup>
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

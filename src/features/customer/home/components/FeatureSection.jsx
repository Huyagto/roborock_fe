"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import { motion, useReducedMotion } from "motion/react";

import { useProducts } from "@/features/catalog/logic/hooks/useProductData";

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
  const dragRef = useRef({ pointerId: null, startX: 0, startScrollLeft: 0, moved: false });
  const suppressClickUntilRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const { data: productData } = useProducts({ limit: 12 }, initialProducts);
  const products = useMemo(
    () => (Array.isArray(productData) ? productData : []),
    [productData],
  );
  const shouldReduceMotion = useReducedMotion();

  const visibleCollections = useMemo(
    () =>
      products
        .filter((item) => item.image)
        .slice(0, 12)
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
      const firstCard = element.querySelector(".collection-card");
      if (!firstCard) return;

      const styles = window.getComputedStyle(element);
      const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
      const cardWidth = firstCard.getBoundingClientRect().width;
      setCardsPerView(Math.max(1, Math.floor((element.clientWidth + gap) / (cardWidth + gap))));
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
      left: target.offsetLeft - element.offsetLeft,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [safeActiveIndex, shouldReduceMotion]);

  const pageCount = Math.ceil(visibleCollections.length / cardsPerView);
  const pageStarts = Array.from(
    new Set(Array.from({ length: pageCount }, (_, index) => Math.min(index * cardsPerView, maxIndex))),
  );
  const activePage = pageStarts.reduce(
    (closest, start, index) => (Math.abs(start - safeActiveIndex) < Math.abs(pageStarts[closest] - safeActiveIndex) ? index : closest),
    0,
  );

  const goToPage = (page) => {
    setActiveIndex(pageStarts[page] || 0);
  };

  const navigate = (direction) => {
    const nextPage = (activePage + direction + pageStarts.length) % pageStarts.length;
    goToPage(nextPage);
  };

  const startDragging = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const element = event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: element.scrollLeft,
      moved: false,
    };
    element.setPointerCapture(event.pointerId);
    element.dataset.dragging = "true";
  };

  const dragSlider = (event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) return;

    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 5) drag.moved = true;
    if (!drag.moved) return;

    event.preventDefault();
    event.currentTarget.scrollLeft = drag.startScrollLeft - distance;
  };

  const finishDragging = (event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) return;

    const element = event.currentTarget;
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    delete element.dataset.dragging;

    if (drag.moved) {
      suppressClickUntilRef.current = window.performance.now() + 500;
      const cards = element.querySelectorAll(".collection-card");
      const nearestPage = pageStarts.reduce((closest, start, index) => {
        const card = cards[start];
        const closestCard = cards[pageStarts[closest]];
        if (!card || !closestCard) return closest;
        const target = card.offsetLeft - element.offsetLeft;
        const closestTarget = closestCard.offsetLeft - element.offsetLeft;
        return Math.abs(target - element.scrollLeft) < Math.abs(closestTarget - element.scrollLeft)
          ? index
          : closest;
      }, 0);
      const targetCard = cards[pageStarts[nearestPage]];
      if (targetCard) {
        element.scrollTo({
          left: targetCard.offsetLeft - element.offsetLeft,
          behavior: shouldReduceMotion ? "auto" : "smooth",
        });
      }
      goToPage(nearestPage);
    }

    dragRef.current.pointerId = null;
  };

  const preventClickAfterDrag = (event) => {
    if (window.performance.now() >= suppressClickUntilRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  if (!visibleCollections.length) return null;

  return (
    <section className="collection-section" id="bo-suu-tap">
      <div className="collection-slider-wrapper">
        <div
          className="collection-slider"
          ref={sliderRef}
          onPointerDown={startDragging}
          onPointerMove={dragSlider}
          onPointerUp={finishDragging}
          onPointerCancel={finishDragging}
          onClickCapture={preventClickAfterDrag}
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
              {pageStarts.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`collection-dot${activePage === index ? " collection-dot--active" : ""}`}
                  onClick={() => goToPage(index)}
                  aria-label={`Nhóm sản phẩm ${index + 1} trên ${pageCount}`}
                  aria-current={activePage === index ? "true" : undefined}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

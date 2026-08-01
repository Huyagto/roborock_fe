"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSection } from "@/features/content/logic/hooks/useContentData";
import styles from "../../styles/hanh-trinh10-nam-section/HanhTrinh10NamSection.module.css";

export default function HanhTrinh10NamSection({ section: initialSection = null }) {
  const { data: fetchedSection, status } = useSection(
    initialSection ? "" : "introduce.timeline",
    initialSection,
  );
  const section = initialSection || fetchedSection;
  const milestones = useMemo(() => {
    if (!Array.isArray(section?.items)) return [];

    return section.items
      .map((item, index) => ({
        id: item.itemKey || item.badge || item.title || index,
        year: item.badge || item.itemKey || "",
        title: item.title || "",
        description: item.body || "",
        image: item.imageUrl || item.thumbUrl || "",
        alt: item.alt || item.title || "Cột mốc phát triển của Roborock",
        titleBold: index > 0,
      }))
      .filter((item) => item.year && item.title && item.description);
  }, [section]);
  const [current, setCurrent] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    offset: 0,
  });

  if (status === "ready" && !section) return null;
  if (!section || !milestones.length) return null;

  const safeCurrent = Math.min(current, milestones.length - 1);
  const prev = () => setCurrent((i) => Math.max(0, Math.min(i, milestones.length - 1) - 1));
  const next = () => setCurrent((i) => Math.min(milestones.length - 1, i + 1));
  const dragThreshold = 90;

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      offset: 0,
    };
    setIsDragging(true);
    setDragOffset(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!isDragging || dragStateRef.current.pointerId !== event.pointerId) return;

    const offset = event.clientX - dragStateRef.current.startX;
    dragStateRef.current.offset = offset;
    setDragOffset(offset);
  }

  function finishDrag(event) {
    if (dragStateRef.current.pointerId !== event.pointerId) return;

    const offset = dragStateRef.current.offset;
    if (offset <= -dragThreshold && safeCurrent < milestones.length - 1) {
      setCurrent((value) => Math.min(value + 1, milestones.length - 1));
    } else if (offset >= dragThreshold && safeCurrent > 0) {
      setCurrent((value) => Math.max(value - 1, 0));
    }

    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      offset: 0,
    };
    setIsDragging(false);
    setDragOffset(0);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  function handlePointerCancel(event) {
    if (dragStateRef.current.pointerId !== event.pointerId) return;
    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      offset: 0,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <section className={styles.section} data-content-section="introduce.timeline">
      <div className={styles.topBar}>
        <h2 className={styles.sectionTitle}>{section.title || "Hanh trinh 10 nam phat trien"}</h2>
        <div className={styles.navButtons}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={prev}
            disabled={safeCurrent === 0}
            aria-label="Trang truoc"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.8333 5.5L7.33331 11L12.8333 16.5" stroke="white" strokeWidth="1.375" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.navBtn}
            onClick={next}
            disabled={safeCurrent === milestones.length - 1}
            aria-label="Trang sau"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.16669 5.5L14.6667 11L9.16669 16.5" stroke="white" strokeWidth="1.375" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div
        className={`${styles.sliderOuter} ${isDragging ? styles.sliderOuterDragging : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={handlePointerCancel}
      >
        <div
          className={`${styles.sliderTrack} ${isDragging ? styles.sliderTrackDragging : ""}`}
          style={{ transform: `translateX(calc(-${safeCurrent} * 100% + ${dragOffset}px))` }}
        >
          {milestones.map((item) => (
            <div key={item.id} className={styles.milestoneCard}>
              <div className={styles.cardImageWrapper}>
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    className={styles.cardImage}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : null}
              </div>
              <div className={styles.cardContent}>
                <span className={styles.cardYear}>{item.year}</span>
                <h3 className={`${styles.cardTitle} ${item.titleBold ? styles.cardTitleBold : ""}`}>
                  {item.title}
                </h3>
                <p className={styles.cardDescription}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.timeline}>
        {milestones.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.timelineYear} ${index === safeCurrent ? styles.timelineYearActive : ""}`}
            onClick={() => setCurrent(index)}
          >
            {item.year}
          </button>
        ))}
      </div>
    </section>
  );
}

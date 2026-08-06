"use client";

import Image from "next/image";
import { useSection } from "@/features/content/logic/hooks/useContentData";
import styles from "../../styles/gia-tri-cot-loi-section/GiaTriCotLoiSection.module.css";

const LIVE_CORE_VALUES = [
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-6.jpg?v=1724990372&width=900",
    label: "Sáng tạo và đổi mới",
  },
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh_minh_hoa_8.jpg?v=1724993137&width=900",
    label: "Vượt trội hơn mỗi ngày",
  },
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-1.jpg?v=1724990260&width=900",
    label: "Thân thiện và chu đáo",
  },
];

export default function GiaTriCotLoiSection({ section: initialSection = null }) {
  const { data: fetchedSection, status } = useSection(
    initialSection ? "" : "introduce.core-values",
    initialSection,
  );
  const section = initialSection || fetchedSection;
  const values = Array.isArray(section?.items)
    ? section.items
        .map((item, index) => ({
          id: item.itemKey || item.id || index,
          image: LIVE_CORE_VALUES[index]?.image || item.imageUrl || item.thumbUrl || "",
          alt: item.alt || LIVE_CORE_VALUES[index]?.label || item.title || "Giá trị cốt lõi Roborock",
          label: LIVE_CORE_VALUES[index]?.label || item.title || "",
        }))
        .filter((item) => item.image && item.label)
    : [];

  if (status === "ready" && !section) return null;
  if (!section) return null;

  return (
    <section className={styles.section} data-content-section="introduce.core-values">
      <div className={styles.inner}>
        <div className={styles.headingCol}>
          <h2 className={styles.heading}>
            <span className={styles.headingHighlight}>
              <svg
                className={styles.underlineSvg}
                width="399"
                height="90"
                viewBox="0 0 399 90"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M322.37 5.46781C322.37 5.46781 60.2985 -4.67319 15.8502 40.5578C-29.4699 86.676 232.033 89.4857 323.832 76.149C473.924 54.3431 321.312 10.307 208.391 16.5121"
                  stroke="#EA0029"
                  strokeWidth="6.98974"
                />
              </svg>
              {section.title || "Giá trị cốt lõi"}
            </span>
          </h2>
        </div>

        <div className={styles.cardsRow} tabIndex={0} aria-label="Danh sách giá trị cốt lõi, cuộn ngang để xem thêm">
          {values.map((item) => (
            <div key={item.id} className={styles.card}>
              <div className={styles.cardImageWrapper}>
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={438}
                  height={548}
                  className={styles.cardImage}
                />
              </div>
              <div className={styles.cardOverlay}>
                <p className={styles.cardLabel}>{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

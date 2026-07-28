"use client";

import Image from "next/image";
import { useSection } from "@/features/content/logic/hooks/useContentData";
import styles from "../../styles/gia-tri-cot-loi-section/GiaTriCotLoiSection.module.css";

const LIVE_CORE_VALUES = [
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-6.jpg?v=1724990372&width=900",
    label: "Sang tao va doi moi",
    description:
      "Tai Roborock, doi moi la hanh trinh khong bao gio dung lai. Chung toi khong ngung no luc de bien y tuong sang tao thanh cac san pham thuc su tuyet voi cho khach hang.",
  },
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh_minh_hoa_8.jpg?v=1724993137&width=900",
    label: "Vuot troi hon moi ngay",
    description:
      "Chung toi tin rang san pham khong chi can hoat dong - ma phai hoat dong vuot troi. Ngay tu lan dau tien tiep xuc voi san pham cua chung toi, khach hang se nhan ra rang Roborock luon duoc che tao de hoat dong ben bi va co hieu suat cao.",
  },
  {
    image: "https://roborock.com.vn/cdn/shop/files/anh-minh-hoa-1.jpg?v=1724990260&width=900",
    label: "Than thien va chu dao",
    description:
      "Chung toi tao ra san pham de giai quyet nhung van de thuc te. Chung toi khong phat trien tinh nang chi vi co the lam duoc ma luon suy nghi can than de tao ra su khac biet thuc su cho cuoc song cua moi nguoi. Cong nghe co the kho tiep can voi nhieu nguoi. Du chung toi lam gi, tu phat trien san pham den noi dung tren mang xa hoi, chung toi luon dat khach hang len hang dau de moi nguoi de dang ket noi va hieu cach chung toi co the tro giup.",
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
          alt: item.alt || LIVE_CORE_VALUES[index]?.label || item.title || "Gia tri cot loi Roborock",
          label: LIVE_CORE_VALUES[index]?.label || item.title || "",
          description: LIVE_CORE_VALUES[index]?.description || item.body || "",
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
              {section.title || "Gia tri cot loi"}
            </span>
          </h2>
        </div>

        <div className={styles.cardsRow}>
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
                <button
                  type="button"
                  className={styles.plusButton}
                  aria-label={`Xem them ve ${item.label}`}
                  title={item.description || item.label}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7 1V13M13 7H1" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

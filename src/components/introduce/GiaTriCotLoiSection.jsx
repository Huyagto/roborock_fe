import Image from "next/image";
import styles from "./GiaTriCotLoiSection.module.css";

const VALUES = [
  {
    id: 1,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/4376de1916154f8cf314d68a3658c478c6266ee6?width=876",
    alt: "Sáng tạo và đổi mới",
    label: "Sáng tạo và đổi mới",
  },
  {
    id: 2,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/613b2942e85f3cdc28e9bf4d4cef0ca176b438e6?width=876",
    alt: "Vượt trội hơn mỗi ngày",
    label: "Vượt trội hơn mỗi ngày",
  },
  {
    id: 3,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/d41f7d9e66c83554492dd4920b5a7d5c0c2ba6e2?width=876",
    alt: "Thân thiện và chu đáo",
    label: "Thân thiện và chu đáo",
  },
];

export default function GiaTriCotLoiSection() {
  return (
    <section className={styles.section}>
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
              Giá trị cốt lõi
            </span>
          </h2>
        </div>

        <div className={styles.cardsRow}>
          {VALUES.map((item) => (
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
                <button className={styles.plusButton} aria-label={`Xem thêm về ${item.label}`}>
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

import styles from "../../styles/giai-thuong-section/GiaiThuongSection.module.css";

export default function GiaiThuongSection() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>
        <em className={styles.highlightedText}>
          <svg
            className={styles.underlineSvg}
            width="337"
            height="32"
            viewBox="0 0 337 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <g clipPath="url(#awards-underline-clip)">
              <path
                d="M5.82705 28.0097C5.82705 28.0097 85.4639 -9.2501 74.2954 9.04713C63.1268 27.3444 59.6694 34.5142 106.83 13.7046C135.48 1.06289 101.974 26.679 152.475 24.0176C183.766 22.3685 239.953 0.295067 331.173 10.7105"
                stroke="#EA0029"
                strokeWidth="7.92974"
                strokeLinecap="round"
              />
            </g>
            <defs>
              <clipPath id="awards-underline-clip">
                <rect width="337" height="32.0002" fill="white" />
              </clipPath>
            </defs>
          </svg>
          <span className={styles.headingText}>Giải thưởng</span>
        </em>
      </h2>
    </section>
  );
}

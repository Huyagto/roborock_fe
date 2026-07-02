import styles from "./AppRouteLoading.module.css";

const THEMES = {
  customer: {
    tint: "#f4f1ea",
    accent: "#2f3136",
    title: "Dang tai noi dung cho khach hang",
  },
  admin: {
    tint: "#eff4fb",
    accent: "#1d4ed8",
    title: "Dang tai khu vuc quan tri",
  },
  staff: {
    tint: "#eff7f1",
    accent: "#1f7a45",
    title: "Dang tai khu vuc nhan vien",
  },
};

export default function AppRouteLoading({ variant = "customer", fullscreen = false }) {
  const theme = THEMES[variant] || THEMES.customer;
  const blocking = fullscreen;

  return (
    <div
      className={`${styles.shell}${fullscreen ? ` ${styles.shellFullscreen}` : ""}${blocking ? ` ${styles.shellBlocking}` : ""}`}
      style={{
        "--loading-tint": theme.tint,
        "--loading-accent": theme.accent,
      }}
      role="status"
      aria-live="polite"
      aria-label={theme.title}
    >
      {blocking ? (
        <div className={styles.blockingCenter}>
          <div className={styles.blockingLogoWrap} aria-hidden="true">
            <div className={styles.blockingLogoHalo} />
            <div className={styles.blockingLogoBadge}>
              <svg className={styles.blockingLogoIcon} viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="48" cy="48" r="48" fill="#E60012" />
                <path
                  d="M29 27H67L38 69H66"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className={styles.blockingProgressTrack} aria-hidden="true">
            <span className={styles.blockingProgressGlow} />
            <span className={styles.blockingProgressBar} />
          </div>
        </div>
      ) : (
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.brand}>
              <span className={styles.eyebrow}>Loading</span>
              <h2 className={styles.heading}>{theme.title}</h2>
              <p className={styles.summary}>He thong dang chuan bi du lieu va giao dien cho ban.</p>
            </div>
            <div className={styles.status}>
              <span className={styles.pulseDot} />
              <span className={styles.statusText}>Dang tai</span>
            </div>
          </div>

          <div className={styles.hero}>
            <div className={styles.heroStage}>
              <div className={`${styles.heroGlow} ${styles.skeleton}`} />
              <div className={`${styles.heroBlock} ${styles.skeleton}`} />
              <div className={styles.heroDockRow}>
                <div className={`${styles.heroDock} ${styles.skeleton}`} />
                <div className={`${styles.heroDockMini} ${styles.skeleton}`} />
              </div>
            </div>
            <div className={styles.heroStack}>
              <div className={styles.statCard}>
                <div className={`${styles.kicker} ${styles.skeleton}`} />
                <div className={`${styles.heroLine} ${styles.skeleton}`} />
                <div className={`${styles.metric} ${styles.skeleton}`} />
              </div>
              <div className={styles.statCard}>
                <div className={`${styles.kicker} ${styles.skeleton}`} />
                <div className={`${styles.heroLine} ${styles.skeleton}`} />
                <div className={`${styles.metricWide} ${styles.skeleton}`} />
              </div>
            </div>
          </div>

          <div className={styles.grid}>
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className={styles.tile}>
                <div className={`${styles.media} ${styles.skeleton}`} />
                <div className={`${styles.lineLg} ${styles.skeleton}`} />
                <div className={`${styles.lineSm} ${styles.skeleton}`} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import styles from "./AppRouteLoading.module.css";

const THEMES = {
  customer: {
    tint: "#f4f1ea",
    accent: "#2f3136",
    title: "Đang tải nội dung cho khách hàng",
    eyebrow: "Roborock Vietnam",
    summary: "Chúng tôi đang chuẩn bị không gian mua sắm và nội dung hiển thị cho bạn.",
  },
  admin: {
    tint: "#eff4fb",
    accent: "#1d4ed8",
    title: "Đang tải khu vực quản trị",
    eyebrow: "RoboPremium Admin",
    summary: "Bảng điều khiển, dữ liệu và thao tác hệ thống đang được nạp.",
  },
  staff: {
    tint: "#eff7f1",
    accent: "#1f7a45",
    title: "Đang tải khu vực nhân viên",
    eyebrow: "RoboPremium Staff",
    summary: "Dữ liệu ca làm, đơn việc và công cụ vận hành đang sẵn sàng.",
  },
};

export default function AppRouteLoading({ variant = "customer", fullscreen = false }) {
  const theme = THEMES[variant] || THEMES.customer;
  const blocking = fullscreen;
  const showRobotRunner = variant === "customer";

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
        <>
          <div className={styles.progressTrack} aria-hidden="true">
            <span className={styles.progressBar} />
            {showRobotRunner ? (
              <span className={styles.robotRunner}>
                <svg className={styles.robotIcon} viewBox="0 0 64 40" fill="none" aria-hidden="true">
                  <rect x="14" y="8" width="36" height="18" rx="9" fill="currentColor" opacity="0.14" />
                  <rect x="18" y="10" width="28" height="14" rx="7" fill="currentColor" opacity="0.2" />
                  <circle cx="24" cy="17" r="2.4" fill="currentColor" />
                  <circle cx="40" cy="17" r="2.4" fill="currentColor" />
                  <path d="M26 21.5C28 23 30 23.7 32 23.7C34 23.7 36 23 38 21.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="32" cy="30" r="8" fill="currentColor" />
                  <circle cx="32" cy="30" r="4.5" fill="white" fillOpacity="0.9" />
                  <path d="M16 31H10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M54 31H48" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
            ) : null}
          </div>
          <div className={styles.blockingCenter}>
            <span className={styles.blockingEyebrow}>{theme.eyebrow}</span>
            <h2 className={styles.blockingTitle}>{theme.title}</h2>
            <p className={styles.blockingSummary}>{theme.summary}</p>
            <div className={styles.blockingStatus}>
              <span className={styles.pulseDot} />
              <span className={styles.statusText}>Đang chuẩn bị trải nghiệm</span>
            </div>
          </div>
        </>
      ) : (
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.brand}>
              <span className={styles.eyebrow}>{theme.eyebrow}</span>
              <h2 className={styles.heading}>{theme.title}</h2>
              <p className={styles.summary}>{theme.summary}</p>
            </div>
            <div className={styles.status}>
              <span className={styles.pulseDot} />
              <span className={styles.statusText}>Đang tải</span>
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

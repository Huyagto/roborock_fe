import Image from "next/image";
import styles from "./AppRouteLoading.module.css";

const THEMES = {
  customer: {
    tint: "#f4f1ea",
    accent: "#2f3136",
    title: "Đang tải nội dung cho khách hàng",
  },
  admin: {
    tint: "#eff4fb",
    accent: "#1d4ed8",
    title: "Đang tải khu vực quản trị",
  },
  staff: {
    tint: "#eff7f1",
    accent: "#1f7a45",
    title: "Đang tải khu vực nhân viên",
  },
};

export default function AppRouteLoading({ variant = "customer", fullscreen = false, immediate = false }) {
  const theme = THEMES[variant] || THEMES.customer;
  const blocking = fullscreen;

  return (
    <div
      className={`${styles.shell}${fullscreen ? ` ${styles.shellFullscreen}` : ""}${blocking ? ` ${styles.shellBlocking}` : ""}${immediate ? ` ${styles.shellImmediate}` : ""}`}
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
              <Image className={styles.blockingLogoIcon} src="/icon.png" alt="" width={64} height={64} priority />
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
              <p className={styles.summary}>Hệ thống đang chuẩn bị dữ liệu và giao diện cho bạn.</p>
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

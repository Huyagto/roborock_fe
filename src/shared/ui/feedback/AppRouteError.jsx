"use client";

import styles from "./AppRouteError.module.css";

const THEMES = {
  customer: {
    tint: "#fbf4ef",
    accent: "#c2410c",
    badge: "Customer Error",
    title: "Trang đang tạm thời gián đoạn",
    description: "Hệ thống vừa gặp sự cố trong quá trình tải nội dung. Bạn có thể thử tải lại để tiếp tục.",
  },
  admin: {
    tint: "#f3f6fb",
    accent: "#1d4ed8",
    badge: "Admin Error",
    title: "Khu vực quản trị đang gặp lỗi",
    description: "Dữ liệu quản trị chưa thể hiển thị ở thời điểm này. Hãy thử tải lại hoặc quay lại bảng điều khiển.",
  },
  staff: {
    tint: "#f4f8f4",
    accent: "#1f7a45",
    badge: "Staff Error",
    title: "Màn hình nhân viên đang gặp lỗi",
    description: "Hệ thống đang có vấn đề trong lúc tải công việc. Bạn hãy thử lại để tiếp tục thao tác.",
  },
};

export default function AppRouteError({ error, reset, variant = "customer" }) {
  const theme = THEMES[variant] || THEMES.customer;
  const message = error?.digest || error?.message || "";

  return (
    <div
      className={styles.shell}
      style={{
        "--error-tint": theme.tint,
        "--error-accent": theme.accent,
      }}
    >
      <div className={styles.card}>
        <div className={styles.badge}>
          <span className={styles.dot} />
          <span>{theme.badge}</span>
        </div>

        <h1 className={styles.title}>{theme.title}</h1>
        <p className={styles.description}>{theme.description}</p>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryButton} onClick={() => reset()}>
            Thử tải lại
          </button>
          <button type="button" className={styles.secondaryButton} onClick={() => window.location.reload()}>
            Tải lại trang
          </button>
        </div>

        {message ? (
          <div className={styles.details}>
            <details>
              <summary className={styles.summary}>Chi tiết lỗi</summary>
              <p className={styles.message}>{message}</p>
            </details>
          </div>
        ) : null}
      </div>
    </div>
  );
}


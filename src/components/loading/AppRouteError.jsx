"use client";

import styles from "./AppRouteError.module.css";

const THEMES = {
  customer: {
    tint: "#fbf4ef",
    accent: "#c2410c",
    badge: "Customer Error",
    title: "Trang dang tam thoi gian doan",
    description: "He thong vua gap su co trong qua trinh tai noi dung. Ban co the thu tai lai de tiep tuc.",
  },
  admin: {
    tint: "#f3f6fb",
    accent: "#1d4ed8",
    badge: "Admin Error",
    title: "Khu vuc quan tri dang gap loi",
    description: "Du lieu quan tri chua the hien thi o thoi diem nay. Hay thu tai lai hoac quay lai bang dieu khien.",
  },
  staff: {
    tint: "#f4f8f4",
    accent: "#1f7a45",
    badge: "Staff Error",
    title: "Man hinh nhan vien dang gap loi",
    description: "He thong dang co van de trong luc tai cong viec. Ban hay thu lai de tiep tuc thao tac.",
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
            Thu tai lai
          </button>
          <button type="button" className={styles.secondaryButton} onClick={() => window.location.reload()}>
            Tai lai trang
          </button>
        </div>

        {message ? (
          <div className={styles.details}>
            <details>
              <summary className={styles.summary}>Chi tiet loi</summary>
              <p className={styles.message}>{message}</p>
            </details>
          </div>
        ) : null}
      </div>
    </div>
  );
}

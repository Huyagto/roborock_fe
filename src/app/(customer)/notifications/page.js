"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import styles from "./page.module.css";

export default function NotificationsPage() {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    let cancelled = false;
    customerApi
      .listNotifications({ limit: 30 })
      .then((notifications) => {
        if (!cancelled) setItems(notifications);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Khong the tai thong bao.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const markRead = async (notification) => {
    if (notification.isRead) return;

    try {
      const updated = await customerApi.markNotificationRead(notification.id);
      setItems((current) => current.map((item) => (item.id === notification.id ? updated : item)));
    } catch (err) {
      setError(err.message || "Khong the cap nhat thong bao.");
    }
  };

  return (
    <>
      <CustomerNavbar />
      <main className={styles.page}>
        <section className={styles.panel} aria-labelledby="notifications-title">
          <div className={styles.iconWrap}>
            <Bell size={28} strokeWidth={1.7} />
          </div>
          <div className={styles.content}>
            <h1 id="notifications-title" className={styles.title}>
              Thong bao
            </h1>
            {isAuthenticated ? (
              <>
                <p className={styles.description}>
                  Cap nhat don hang, bao hanh va phan hoi ho tro cua {user?.email || "tai khoan cua ban"}.
                </p>
                {error && <p className={styles.errorText}>{error}</p>}
                <div className={styles.list}>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.notificationItem} ${item.isRead ? "" : styles.unreadItem}`}
                      onClick={() => markRead(item)}
                    >
                      <span className={styles.itemTop}>
                        <strong>{item.title}</strong>
                        {!item.isRead && <span>Chua doc</span>}
                      </span>
                      <span className={styles.itemMessage}>{item.message}</span>
                      <time>{new Date(item.createdAt).toLocaleString("vi-VN")}</time>
                    </button>
                  ))}
                  {!items.length && (
                    <div className={styles.emptyState}>
                      {loading
                        ? "Dang tai thong bao..."
                        : "Chua co thong bao moi. Cac cap nhat don hang va bao hanh se xuat hien tai day."}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className={styles.description}>
                  Dang nhap de xem thong bao don hang, lich bao hanh va uu dai danh rieng cho ban.
                </p>
                <Link href="/login" className={styles.loginLink}>
                  Dang nhap
                </Link>
              </>
            )}
          </div>
        </section>
      </main>
      <CustomerFooter />
    </>
  );
}

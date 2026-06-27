"use client";

import Link from "next/link";
import { Bell } from "lucide-react";

import { useAuth } from "@/components/layout/AuthContext";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import styles from "./page.module.css";

export default function NotificationsPage() {
  const { isAuthenticated, user } = useAuth();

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
              Thông báo
            </h1>
            {isAuthenticated ? (
              <p className={styles.description}>
                Chưa có thông báo mới cho {user?.email}. Các cập nhật đơn hàng và bảo hành sẽ
                xuất hiện tại đây.
              </p>
            ) : (
              <>
                <p className={styles.description}>
                  Đăng nhập để xem thông báo đơn hàng, lịch bảo hành và ưu đãi dành riêng cho bạn.
                </p>
                <Link href="/login" className={styles.loginLink}>
                  Đăng nhập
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

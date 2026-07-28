"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck, ChevronLeft, ChevronRight } from "lucide-react";

import { useAuth } from "@/features/auth/ui/AuthContext";
import {
  listNotifications,
  markAllNotificationsRead,
  updateNotificationStatus,
} from "@/features/notifications/logic/api/notificationsGateway";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "../styles/NotificationsPage.module.css";

const PAGE_SIZE = 10;
const CATEGORY_OPTIONS = [
  ["", "Tất cả loại"], ["ORDER", "Đơn hàng"], ["CUSTOMER_TICKET", "Hỗ trợ"], ["AFTER_SALES_CASE", "Bảo hành"],
];

function safeActionUrl(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "";
}

export default function NotificationsPage() {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [unreadCount, setUnreadCount] = useState(0);
  const [readFilter, setReadFilter] = useState("");
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    setError("");
    try {
      const data = await listNotifications({ page, limit: PAGE_SIZE, ...(readFilter ? { isRead: readFilter } : {}), ...(entityType ? { entityType } : {}) });
      setItems(data?.items || []);
      setPagination(data?.pagination || { page, total: 0, totalPages: 1 });
      setUnreadCount(Number(data?.unreadCount || 0));
    } catch (cause) {
      setError(cause.message || "Không thể tải thông báo.");
    } finally {
      setLoading(false);
    }
  }, [entityType, isAuthenticated, page, readFilter]);

  // The effect synchronizes the current server-side filters with the notification API.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function setRead(notification, isRead) {
    try {
      const updated = await updateNotificationStatus(notification.id, isRead);
      setItems((current) => current.map((item) => item.id === notification.id ? updated : item));
      setUnreadCount((current) => Math.max(0, current + (isRead ? -1 : 1)));
      window.dispatchEvent(new Event("customer-notifications-changed"));
    } catch (cause) { setError(cause.message || "Không thể cập nhật thông báo."); }
  }

  async function markAllRead() {
    try {
      await markAllNotificationsRead();
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
      window.dispatchEvent(new Event("customer-notifications-changed"));
    } catch (cause) { setError(cause.message || "Không thể đánh dấu tất cả là đã đọc."); }
  }

  function changeFilter(setter, value) { setter(value); setPage(1); }

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="notifications-title">
        <div className={styles.heading}>
          <div className={styles.titleGroup}><span className={styles.iconWrap}><Bell size={25} /></span><div><h1 id="notifications-title" className={styles.title}>Thông báo</h1><p className={styles.description}>Cập nhật dành cho {user?.email || "tài khoản của bạn"}. {unreadCount} thông báo chưa đọc.</p></div></div>
          {isAuthenticated && unreadCount > 0 ? <button type="button" className={styles.markAllButton} onClick={markAllRead}><CheckCheck size={17} />Đánh dấu tất cả đã đọc</button> : null}
        </div>
        {isAuthenticated ? <>
          <div className={styles.filters}>
            <select aria-label="Trạng thái đọc" value={readFilter} onChange={(event) => changeFilter(setReadFilter, event.target.value)}><option value="">Tất cả trạng thái</option><option value="false">Chưa đọc</option><option value="true">Đã đọc</option></select>
            <select aria-label="Loại thông báo" value={entityType} onChange={(event) => changeFilter(setEntityType, event.target.value)}>{CATEGORY_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </div>
          {error ? <div className={styles.errorText} role="alert">{error}<button type="button" onClick={load}>Thử lại</button></div> : null}
          <div className={styles.list} aria-busy={loading}>
            {loading ? Array.from({ length: 4 }, (_, index) => <div key={index} className={styles.skeleton} />) : items.map((item) => {
              const href = safeActionUrl(item.actionUrl);
              return <article key={item.id} className={`${styles.notificationItem} ${item.isRead ? "" : styles.unreadItem}`}>
                <div className={styles.itemTop}><strong>{item.title}</strong>{!item.isRead ? <span>Chưa đọc</span> : null}</div>
                <p className={styles.itemMessage}>{item.message}</p>
                <div className={styles.itemFooter}><time>{formatDateTime(item.createdAt)}</time><div>{href ? <Link href={href} onClick={() => !item.isRead && setRead(item, true)}>Xem chi tiết</Link> : null}<button type="button" onClick={() => setRead(item, !item.isRead)}>{item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}</button></div></div>
              </article>;
            })}
            {!loading && !items.length ? <div className={styles.emptyState}>Không có thông báo phù hợp với bộ lọc hiện tại.</div> : null}
          </div>
          {!loading && pagination.totalPages > 1 ? <nav className={styles.pagination} aria-label="Phân trang thông báo"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={17} />Trang trước</button><span>Trang {pagination.page}/{pagination.totalPages} · {pagination.total} thông báo</span><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)}>Trang sau<ChevronRight size={17} /></button></nav> : null}
        </> : <div className={styles.signedOut}><p>Đăng nhập để xem thông báo đơn hàng, hỗ trợ và bảo hành của bạn.</p><Link href="/login" className={styles.loginLink}>Đăng nhập</Link></div>}
      </section>
    </main>
  );
}

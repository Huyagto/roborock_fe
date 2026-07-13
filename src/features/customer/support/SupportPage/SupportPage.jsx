"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageSquareWarning, Play, Wrench } from "lucide-react";

import { useAuth } from "@/features/auth/components/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";

import styles from "./SupportPage.module.css";

const PAGE_SIZE = 6;
const TICKET_FETCH_LIMIT = 20;

function formatTicketReference(ticket) {
  return ticket?.code || ticket?.ticketCode || ticket?.referenceCode || `#${ticket?.id || "-"}`;
}

function formatRelativeTime(value) {
  if (!value) return "Vừa tạo";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.round(diff / 60000));
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return date.toLocaleDateString("vi-VN");
}

function formatFullDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getTicketTypeLabel(type) {
  switch (String(type || "").toUpperCase()) {
    case "ORDER_SUPPORT":
      return "Đơn hàng";
    case "PRODUCT_FAULT":
      return "Máy gặp lỗi";
    case "WARRANTY":
      return "Bảo hành";
    case "FEEDBACK":
      return "Góp ý dịch vụ";
    default:
      return "Hỗ trợ chung";
  }
}

function getTicketStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "ESCALATED_TO_TECH":
      return "Đã chuyển kỹ thuật";
    case "TECH_REVIEWING":
      return "Kỹ thuật đang xử lý";
    case "SERVICE_REVIEWING":
      return "Service đang xử lý";
    case "WAITING_CUSTOMER":
      return "Đang chờ phản hồi";
    case "RESOLVED":
      return "Đã xử lý";
    case "CLOSED":
      return "Đã đóng";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return "Mới tiếp nhận";
  }
}

function getStatusTone(status) {
  switch (String(status || "").toUpperCase()) {
    case "ESCALATED_TO_TECH":
    case "TECH_REVIEWING":
      return "tech";
    case "RESOLVED":
    case "CLOSED":
      return "done";
    case "WAITING_CUSTOMER":
      return "waiting";
    default:
      return "processing";
  }
}

function getDepartmentLabel(ticket) {
  const department = String(
    ticket?.metadata?.currentDepartment
      || ticket?.metadata?.targetDepartment
      || ticket?.assignedTech?.id
      || ticket?.assignedService?.id
      || "",
  ).toUpperCase();

  if (department.includes("TECH")) return "Kỹ thuật";
  if (department.includes("SERVICE")) return "Service";
  return "Service";
}

function getAttachmentSummary(attachments = []) {
  if (!attachments.length) return "";
  const imageCount = attachments.filter((item) => item.mediaType === "IMAGE").length;
  const videoCount = attachments.filter((item) => item.mediaType === "VIDEO").length;
  const parts = [];
  if (imageCount) parts.push(`${imageCount} ảnh`);
  if (videoCount) parts.push(`${videoCount} video`);
  return parts.join(" • ");
}

function getTicketBadges(ticket) {
  const badges = [];
  if (String(ticket?.source || "").toUpperCase().startsWith("AI_ASSISTANT")) {
    badges.push({ label: "AI tạo", tone: "dark" });
  }
  if (ticket?.metadata?.aiSuggestedDepartment === "TECHNICAL_STAFF") {
    badges.push({ label: "Gợi ý chuyển kỹ thuật", tone: "soft" });
  }
  return badges;
}

export default function SupportPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [sortDirection, setSortDirection] = useState("desc");
  const [loading, setLoading] = useState(true);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent("/support")}`;

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function loadTickets() {
      if (!isAuthenticated) {
        if (!cancelled) {
          setTickets([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const { items } = await customerApi.listTickets({ limit: TICKET_FETCH_LIMIT });
        if (!cancelled) {
          setTickets(items);
        }
      } catch {
        if (!cancelled) {
          setTickets([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTickets();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  const sortedTickets = useMemo(() => [...tickets].sort((left, right) => {
    const leftTime = new Date(left.createdAt || 0).getTime();
    const rightTime = new Date(right.createdAt || 0).getTime();
    return sortDirection === "asc" ? leftTime - rightTime : rightTime - leftTime;
  }), [sortDirection, tickets]);
  const total = sortedTickets.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visibleTickets = sortedTickets.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const visibleStart = visibleTickets.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const visibleEnd = visibleTickets.length ? visibleStart + visibleTickets.length - 1 : 0;

  function changePage(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
  }

  function changeSort(event) {
    setSortDirection(event.target.value);
    setPage(1);
  }

  return (
    <main className={styles.supportPage}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>TRUNG TÂM HỖ TRỢ THÔNG MINH</span>
          <h1 className={styles.pageTitle}>Trung tâm bảo hành & hỗ trợ</h1>
          <p className={styles.pageDescription}>
            Theo dõi ticket đã gửi tại đây. Trợ lý AI Roborock giờ đã được tách thành widget riêng của toàn website, bạn có thể hỏi và tạo ticket ở bất kỳ trang nào.
          </p>
        </div>
        <div className={styles.heroAside}>
          <div className={styles.heroStat}>
            <strong>{total}</strong>
            <span>Tổng ticket</span>
          </div>
          <div className={styles.heroStat}>
            <strong>AI</strong>
            <span>Widget hỗ trợ toàn site</span>
          </div>
        </div>
      </section>

      <section className={styles.historyPanel}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.eyebrow}>LỊCH SỬ TICKET</span>
            <h2 className={styles.sectionTitle}>Các ticket bạn đã gửi</h2>
            <p className={styles.sectionDescription}>
              Bạn có thể mở trợ lý AI ở góc phải dưới để tạo ticket mới, rồi quay lại đây theo dõi tiến độ xử lý.
            </p>
          </div>
          <div className={styles.headerActions}>
            <label className={styles.sortControl}>
              <span>Sắp xếp</span>
              <select value={sortDirection} onChange={changeSort}>
                <option value="desc">Mới nhất</option>
                <option value="asc">Cũ nhất</option>
              </select>
            </label>
            <Link href="/support/new" className={styles.secondaryButtonLink}>
              Form thủ công
            </Link>
          </div>
        </div>

        <div className={styles.requestList}>
          {authLoading || loading ? (
            [0, 1, 2].map((index) => <div key={index} className={styles.loadingCard} />)
          ) : !isAuthenticated ? (
            <div className={styles.emptyState}>
              <h3>Đăng nhập để xem ticket đã gửi</h3>
              <p>Lịch sử hỗ trợ và bảo hành chỉ hiển thị khi bạn đăng nhập vào tài khoản đã tạo ticket.</p>
              <Link href={loginRedirectHref} className={styles.primaryButton}>
                Đăng nhập
              </Link>
            </div>
          ) : visibleTickets.length ? (
            visibleTickets.map((ticket) => {
              const badges = getTicketBadges(ticket);
              return (
                <article key={ticket.id} className={styles.requestCard}>
                  <div className={styles.requestTop}>
                    <div className={styles.requestIcon}>
                      {["PRODUCT_FAULT", "WARRANTY"].includes(String(ticket.type || "").toUpperCase()) ? (
                        <Wrench size={18} aria-hidden="true" />
                      ) : (
                        <MessageSquareWarning size={18} aria-hidden="true" />
                      )}
                    </div>
                    <div className={styles.requestBody}>
                      <div className={styles.requestHeading}>
                        <div>
                          <div className={styles.requestMetaRow}>
                            <span className={styles.ticketCode}>{formatTicketReference(ticket)}</span>
                            <span className={`${styles.statusBadge} ${styles[`statusBadge_${getStatusTone(ticket.status)}`]}`}>
                              {getTicketStatusLabel(ticket.status)}
                            </span>
                          </div>
                          <h3 className={styles.requestTitle}>{ticket.subject || "Yêu cầu hỗ trợ khách hàng"}</h3>
                        </div>
                        {badges.length ? (
                          <div className={styles.badgeRow}>
                            {badges.map((badge) => (
                              <span
                                key={`${ticket.id}-${badge.label}`}
                                className={`${styles.infoBadge} ${badge.tone === "dark" ? styles.infoBadgeDark : styles.infoBadgeSoft}`}
                              >
                                {badge.label}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className={styles.requestInfoGrid}>
                        <p><strong>Loại:</strong> {getTicketTypeLabel(ticket.type)}</p>
                        <p><strong>Bộ phận hiện tại:</strong> {getDepartmentLabel(ticket)}</p>
                        <p><strong>Tạo lúc:</strong> {formatFullDate(ticket.createdAt)}</p>
                        <p><strong>Cập nhật:</strong> {formatRelativeTime(ticket.updatedAt || ticket.createdAt)}</p>
                      </div>

                      <p className={styles.requestDescription}>
                        {ticket.product?.name
                          ? `${ticket.product.name}${ticket.order?.code ? ` • Đơn ${ticket.order.code}` : ""}`
                          : ticket.order?.code
                            ? `Liên quan đơn ${ticket.order.code}`
                            : ticket.branch?.name || "Service sẽ tiếp nhận và cập nhật thêm"}
                      </p>

                      {ticket.message ? <p className={styles.requestMessage}>{ticket.message}</p> : null}

                      {ticket.attachments?.length ? (
                        <div className={styles.attachmentBlock}>
                          <div className={styles.attachmentHeader}>
                            <strong>Ảnh/video đã gửi</strong>
                            <span>{getAttachmentSummary(ticket.attachments)}</span>
                          </div>
                          <div className={styles.attachmentPreviewList}>
                            {ticket.attachments.slice(0, 4).map((attachment) => (
                              <a
                                key={attachment.id}
                                href={attachment.cloudinaryUrl || attachment.publicPath || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.attachmentPreview}
                              >
                                {attachment.mediaType === "IMAGE" ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={attachment.cloudinaryUrl || attachment.publicPath} alt={attachment.fileName} />
                                ) : (
                                  <div className={styles.attachmentVideoBadge}>
                                    <Play size={14} aria-hidden="true" />
                                    <span>Video</span>
                                  </div>
                                )}
                              </a>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <div className={styles.requestActions}>
                        {ticket.order?.id ? (
                          <Link href={`/orders/${ticket.order.id}`} className={styles.requestActionLink}>
                            Xem đơn hàng
                          </Link>
                        ) : null}
                        <Link href={`/support/new?type=${ticket.type || "GENERAL"}`} className={styles.requestActionLink}>
                          Tạo yêu cầu tương tự
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              <h3>Bạn chưa có ticket nào</h3>
              <p>Mở trợ lý AI Roborock ở góc phải dưới để hỏi đáp, tạo ticket mới và gửi yêu cầu cho Service từ bất kỳ trang nào.</p>
              <Link href="/support/new" className={styles.secondaryButtonLink}>
                Hoặc dùng form thủ công
              </Link>
            </div>
          )}
        </div>

        {!authLoading && !loading && isAuthenticated && visibleTickets.length ? (
          <nav className={styles.pagination} aria-label="Phân trang ticket">
            <p className={styles.paginationText}>
              Hiển thị {visibleStart}-{visibleEnd} trên tổng {total} ticket
            </p>
            <div className={styles.paginationControls}>
              <button
                type="button"
                className={styles.paginationButton}
                onClick={() => changePage(page - 1)}
                disabled={page === 1}
              >
                Trang trước
              </button>
              <span className={styles.pageIndicator}>Trang {page}/{totalPages}</span>
              <button
                type="button"
                className={styles.paginationButton}
                onClick={() => changePage(page + 1)}
                disabled={page === totalPages}
              >
                Trang sau
              </button>
            </div>
          </nav>
        ) : null}
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Headphones, MessageSquareWarning, Play, ShieldCheck, Wrench } from "lucide-react";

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
      return "Đang được xử lý";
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
  if (department.includes("SERVICE")) return "Chăm sóc khách hàng";
  return "Chăm sóc khách hàng";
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

export default function SupportPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(1);
  const [sortDirection, setSortDirection] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent("/support")}`;

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function loadTickets() {
      if (!isAuthenticated) {
        if (!cancelled) {
          setTickets([]);
          setLoadError(false);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setLoadError(false);
      try {
        const { items } = await customerApi.listTickets({ limit: TICKET_FETCH_LIMIT });
        if (!cancelled) {
          setTickets(items);
        }
      } catch {
        if (!cancelled) {
          setTickets([]);
          setLoadError(true);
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
          <p className={styles.contextLabel}>Hỗ trợ khách hàng Roborock</p>
          <h1 className={styles.pageTitle}>Chúng tôi có thể hỗ trợ gì cho bạn?</h1>
          <p className={styles.pageDescription}>
            Gửi yêu cầu về sản phẩm, đơn hàng hoặc bảo hành. Mọi tiến trình xử lý sẽ được cập nhật tại đây để bạn dễ dàng theo dõi.
          </p>
          <div className={styles.heroActions}>
            <Link href="/support/new" className={styles.primaryButton}>
              <Headphones size={18} aria-hidden="true" />
              Gửi yêu cầu hỗ trợ
            </Link>
            <Link href="/support/warranty-check" className={styles.secondaryButtonLink}>
              <ShieldCheck size={18} aria-hidden="true" />
              Kiểm tra bảo hành
            </Link>
          </div>
        </div>
        <div className={styles.supportNote}>
          <strong>Hỗ trợ rõ ràng, theo dõi thuận tiện</strong>
          <p>Mỗi yêu cầu có mã tham chiếu và trạng thái riêng. Bạn có thể quay lại trang này bất cứ lúc nào để xem cập nhật mới nhất.</p>
        </div>
      </section>

      <section className={styles.historyPanel}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Yêu cầu của bạn</h2>
            <p className={styles.sectionDescription}>
              {authLoading || loading
                ? "Đang tải lịch sử yêu cầu của bạn..."
                : loadError
                  ? "Không thể cập nhật lịch sử yêu cầu ở thời điểm hiện tại."
                : isAuthenticated
                  ? `${total} yêu cầu trong tài khoản. Chọn một yêu cầu để xem thông tin và trạng thái xử lý.`
                  : "Đăng nhập để xem lại các yêu cầu hỗ trợ và bảo hành đã gửi."}
            </p>
          </div>
          <div className={styles.headerActions}>
            {isAuthenticated && total > 1 ? (
              <label className={styles.sortControl}>
                <span>Sắp xếp</span>
                <select value={sortDirection} onChange={changeSort}>
                  <option value="desc">Mới nhất</option>
                  <option value="asc">Cũ nhất</option>
                </select>
              </label>
            ) : null}
            <Link href="/support/new" className={styles.newRequestLink}>Gửi yêu cầu mới</Link>
          </div>
        </div>

        <div className={styles.requestList}>
          {authLoading || loading ? (
            [0, 1, 2].map((index) => <div key={index} className={styles.loadingCard} />)
          ) : loadError ? (
            <div className={styles.emptyState} role="status">
              <div className={styles.emptyStateIcon}><MessageSquareWarning size={24} aria-hidden="true" /></div>
              <div className={styles.emptyStateCopy}>
                <h3>Chưa thể tải danh sách yêu cầu</h3>
                <p>Đã có lỗi kết nối. Vui lòng kiểm tra mạng và thử lại.</p>
              </div>
              <button type="button" className={styles.secondaryButtonLink} onClick={() => window.location.reload()}>
                Thử lại
              </button>
            </div>
          ) : !isAuthenticated ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}><Headphones size={24} aria-hidden="true" /></div>
              <div className={styles.emptyStateCopy}>
                <h3>Đăng nhập để xem yêu cầu đã gửi</h3>
                <p>Lịch sử hỗ trợ và bảo hành được lưu theo tài khoản của bạn.</p>
              </div>
              <Link href={loginRedirectHref} className={styles.primaryButton}>
                Đăng nhập
              </Link>
            </div>
          ) : visibleTickets.length ? (
            visibleTickets.map((ticket) => (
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
                            : ticket.branch?.name || "Bộ phận hỗ trợ sẽ tiếp nhận và cập nhật thêm"}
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
            ))
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}><MessageSquareWarning size={24} aria-hidden="true" /></div>
              <div className={styles.emptyStateCopy}>
                <h3>Bạn chưa có yêu cầu nào</h3>
                <p>Khi cần hỗ trợ về sản phẩm, đơn hàng hoặc bảo hành, hãy gửi thông tin để bộ phận phụ trách tiếp nhận.</p>
              </div>
              <Link href="/support/new" className={styles.primaryButton}>
                Gửi yêu cầu đầu tiên
              </Link>
            </div>
          )}
        </div>

        {!authLoading && !loading && isAuthenticated && visibleTickets.length ? (
          <nav className={styles.pagination} aria-label="Phân trang yêu cầu hỗ trợ">
            <p className={styles.paginationText}>
              Hiển thị {visibleStart}-{visibleEnd} trên tổng {total} yêu cầu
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

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Headset, MessageSquareWarning, Package, ShieldCheck, Truck, Wrench } from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";

import styles from "./SupportPage.module.css";

const SUPPORT_CATEGORIES = [
  {
    key: "general",
    icon: Headset,
    title: "Hỗ trợ chung",
    description: "Các câu hỏi, khiếu nại hoặc góp ý chung sẽ được đội service tiếp nhận.",
  },
  {
    key: "orders",
    icon: Package,
    title: "Đơn hàng",
    description: "Các yêu cầu liên quan đến tiến độ giao hàng, thanh toán hoặc xử lý đơn.",
  },
  {
    key: "technical",
    icon: Wrench,
    title: "Lỗi máy đã mua",
    description: "Chọn đúng đơn hàng và sản phẩm đã mua để case được chuyển thẳng cho kỹ thuật.",
  },
  {
    key: "warranty",
    icon: ShieldCheck,
    title: "Bảo hành",
    description: "Các yêu cầu bảo hành có gắn sản phẩm đã mua sẽ được kỹ thuật kiểm tra riêng.",
  },
];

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

function getTicketTypeLabel(type) {
  switch (String(type || "").toUpperCase()) {
    case "ORDER_SUPPORT":
      return "Hỗ trợ đơn hàng";
    case "PRODUCT_FAULT":
      return "Báo lỗi sản phẩm";
    case "WARRANTY":
      return "Yêu cầu bảo hành";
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
    default:
      return "processing";
  }
}

function buildRepeatRequestHref(ticket) {
  const params = new URLSearchParams();
  if (ticket?.type) params.set("type", String(ticket.type).toUpperCase());
  if (ticket?.order?.id) params.set("orderId", String(ticket.order.id));
  if (ticket?.product?.id) params.set("productId", String(ticket.product.id));
  if (ticket?.subject) params.set("subject", String(ticket.subject));
  return `/support/new?${params.toString()}`;
}

export default function SupportPage() {
  const { isAuthenticated } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const createRequestHref = isAuthenticated ? "/support/new" : "/login?redirect=%2Fsupport%2Fnew";

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      try {
        const data = await customerApi.listTickets({ limit: 20 });
        if (!cancelled) setTickets(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setTickets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTickets();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className={styles.supportPage}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>TRUNG TÂM HỖ TRỢ</span>
          <h1 className={styles.heroTitle}>Gửi yêu cầu đúng bộ phận, xử lý nhanh hơn.</h1>
          <p className={styles.heroDescription}>
            Khiếu nại và hỗ trợ chung sẽ do service tiếp nhận. Riêng các case lỗi máy có chọn đúng đơn hàng và sản phẩm đã mua sẽ được chuyển thẳng cho kỹ thuật.
          </p>
        </div>

        <div className={styles.heroActions}>
          <Link href={createRequestHref} className={styles.primaryButton}>
            Tạo yêu cầu mới
          </Link>
          <a href="tel:1900633253" className={styles.secondaryButton}>
            Gọi hotline 1900 633 253
          </a>
        </div>
      </section>

      <section className={styles.categories}>
        {SUPPORT_CATEGORIES.map((category) => (
          <article key={category.key} className={styles.categoryCard}>
            <div className={styles.categoryIcon}>
              <category.icon size={22} aria-hidden="true" />
            </div>
            <h2 className={styles.categoryTitle}>{category.title}</h2>
            <p className={styles.categoryDescription}>{category.description}</p>
          </article>
        ))}
      </section>

      <section className={styles.contentGrid}>
        <div className={styles.recentColumn}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.eyebrow}>YÊU CẦU GẦN ĐÂY</span>
              <h2 className={styles.sectionTitle}>Lịch sử hỗ trợ của bạn</h2>
            </div>
            <Link href={createRequestHref} className={styles.inlineLink}>
              Tạo thêm yêu cầu
            </Link>
          </div>

          <div className={styles.requestList}>
            {loading ? (
              [0, 1, 2].map((index) => <div key={index} className={styles.loadingCard} />)
            ) : tickets.length ? (
              tickets.map((ticket) => (
                <article key={ticket.id} className={styles.requestCard}>
                  <div className={styles.requestMain}>
                    <div className={styles.requestIcon}>
                      {["PRODUCT_FAULT", "WARRANTY"].includes(String(ticket.type || "").toUpperCase()) ? (
                        <Wrench size={18} aria-hidden="true" />
                      ) : (
                        <MessageSquareWarning size={18} aria-hidden="true" />
                      )}
                    </div>
                    <div className={styles.requestBody}>
                      <div className={styles.requestTop}>
                        <h3 className={styles.requestTitle}>{ticket.subject}</h3>
                        <span className={`${styles.statusBadge} ${styles[`statusBadge_${getStatusTone(ticket.status)}`]}`}>
                          {getTicketStatusLabel(ticket.status)}
                        </span>
                      </div>
                      <p className={styles.requestMeta}>
                        {getTicketTypeLabel(ticket.type)} • {formatRelativeTime(ticket.updatedAt || ticket.createdAt)}
                      </p>
                      <p className={styles.requestDescription}>
                        {ticket.product?.name
                          ? `${ticket.product.name}${ticket.order?.code ? ` • Đơn ${ticket.order.code}` : ""}`
                          : ticket.branch?.name || "Đang chờ nhân sự tiếp nhận"}
                      </p>
                      {ticket.message ? (
                        <p className={styles.requestMessage}>{ticket.message}</p>
                      ) : null}
                      <div className={styles.requestActions}>
                        {ticket.order?.id ? (
                          <Link href={`/orders/${ticket.order.id}`} className={styles.requestActionLink}>
                            Xem đơn hàng
                          </Link>
                        ) : null}
                        <Link href={buildRepeatRequestHref(ticket)} className={styles.requestActionLink}>
                          Tạo yêu cầu tương tự
                        </Link>
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className={styles.requestChevron} aria-hidden="true" />
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                <h3>Chưa có yêu cầu nào được gửi</h3>
                <p>Bạn có thể tạo yêu cầu hỗ trợ mới để service hoặc kỹ thuật tiếp nhận ngay.</p>
                <Link href={createRequestHref} className={styles.primaryButton}>
                  Gửi yêu cầu đầu tiên
                </Link>
              </div>
            )}
          </div>
        </div>

        <aside className={styles.sideColumn}>
          <div className={styles.sideCardDark}>
            <div className={styles.sideCardHeader}>
              <Truck size={18} aria-hidden="true" />
              <span>Luồng xử lý tự động</span>
            </div>
            <ul className={styles.ruleList}>
              <li>Hỗ trợ chung, khiếu nại và góp ý: chuyển cho service.</li>
              <li>Báo lỗi máy hoặc bảo hành có chọn đơn hàng và sản phẩm đã mua: chuyển cho kỹ thuật.</li>
              <li>Case thiếu thông tin mua hàng vẫn được service tiếp nhận để hướng dẫn thêm.</li>
            </ul>
          </div>

          <div className={styles.sideCardLight}>
            <span className={styles.eyebrow}>LIÊN HỆ NHANH</span>
            <h3>Cần hỗ trợ gấp?</h3>
            <p>Hotline và email vẫn luôn sẵn sàng nếu bạn cần được xử lý nhanh hơn ngoài form.</p>
            <a href="tel:1900633253" className={styles.contactLink}>1900 633 253</a>
            <a href="mailto:support@precision-robotics.vn" className={styles.contactLink}>
              support@precision-robotics.vn
            </a>
          </div>
        </aside>
      </section>
    </main>
  );
}

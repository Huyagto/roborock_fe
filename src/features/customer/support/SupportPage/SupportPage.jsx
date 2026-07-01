"use client";

import { useState } from "react";
import {
  ChevronRight,
  FileText,
  HelpCircle,
  Mail,
  MessageSquare,
  Package,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Truck,
  Undo2,
} from "lucide-react";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import styles from "./SupportPage.module.css";

const SUGGESTIONS = [
  { label: "Kết nối Wi-Fi", href: "#ket-noi-wifi" },
  { label: "Vệ sinh robot", href: "#ve-sinh-robot" },
  { label: "Thay túi rác", href: "#thay-tui-rac" },
];

const CATEGORIES = [
  {
    key: "orders",
    icon: Package,
    tone: "dark",
    title: "Đơn hàng",
    description: "Kiểm tra tiến độ và lịch sử mua sắm của bạn.",
  },
  {
    key: "shipping",
    icon: Truck,
    tone: "cyan",
    title: "Giao hàng",
    description: "Theo dõi thời gian dự kiến và đơn vị vận chuyển.",
  },
  {
    key: "warranty",
    icon: ShieldCheck,
    tone: "dark",
    title: "Bảo hành",
    description: "Đăng ký thiết bị và kiểm tra thời hạn bảo hành.",
  },
  {
    key: "returns",
    icon: Undo2,
    tone: "gray",
    title: "Trả hàng",
    description: "Quy trình hoàn tiền và đổi trả hàng minh bạch.",
  },
];

const RECENT_REQUESTS = [
  {
    key: "SUP-88219",
    icon: MessageSquare,
    title: "Robot Vacuum S9 không sạc điện",
    meta: "Mã yêu cầu: #SUP-88219 • Cập nhật 2 giờ trước",
    status: "Đang xử lý",
    tone: "processing",
  },
  {
    key: "SUP-87102",
    icon: FileText,
    title: "Yêu cầu xuất hóa đơn điện tử",
    meta: "Mã yêu cầu: #SUP-87102 • Đã giải quyết hôm qua",
    status: "Hoàn thành",
    tone: "done",
  },
  {
    key: "SUP-86994",
    icon: HelpCircle,
    title: "Hỏi về chính sách trả hàng",
    meta: "Mã yêu cầu: #SUP-86994 • Ngày 12/10/2023",
    status: "Hoàn thành",
    tone: "done",
  },
];

export default function SupportPage() {
  const [query, setQuery] = useState("");

  return (
    <>
      <CustomerNavbar />
      <main className={styles.supportPage}>
        <section className={styles.hero}>
          <h1 className={styles.heroTitle}>Bạn cần hỗ trợ gì?</h1>

          <form className={styles.searchForm} onSubmit={(event) => event.preventDefault()}>
            <div className={styles.searchBar}>
              <Search className={styles.searchIcon} size={20} aria-hidden="true" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Tìm kiếm hướng dẫn, trạng thái đơn hàng hoặc chính sách"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" className={styles.searchButton}>
                Tìm kiếm
              </button>
            </div>

            <div className={styles.suggestions}>
              <span className={styles.suggestionsLabel}>Gợi ý:</span>
              {SUGGESTIONS.map((suggestion, index) => (
                <span key={suggestion.href} className={styles.suggestionItem}>
                  {index > 0 && <span className={styles.suggestionDivider}>|</span>}
                  <a href={suggestion.href} className={styles.suggestionLink}>
                    {suggestion.label}
                  </a>
                </span>
              ))}
            </div>
          </form>
        </section>

        <section className={styles.categories}>
          {CATEGORIES.map((category) => (
            <article key={category.key} className={styles.categoryCard}>
              <div className={`${styles.categoryIcon} ${styles[`categoryIcon${category.tone}`]}`}>
                <category.icon size={24} aria-hidden="true" />
              </div>
              <h3 className={styles.categoryTitle}>{category.title}</h3>
              <p className={styles.categoryDescription}>{category.description}</p>
            </article>
          ))}
        </section>

        <section className={styles.contentGrid}>
          <div className={styles.recentColumn}>
            <div className={styles.recentHeader}>
              <h2 className={styles.recentTitle}>Yêu cầu gần đây</h2>
              <a href="#tat-ca-yeu-cau" className={styles.viewAllLink}>
                Xem tất cả
              </a>
            </div>

            <ul className={styles.requestList}>
              {RECENT_REQUESTS.map((request) => (
                <li key={request.key} className={styles.requestItem}>
                  <div className={styles.requestInfo}>
                    <div className={styles.requestIcon}>
                      <request.icon size={20} aria-hidden="true" />
                    </div>
                    <div className={styles.requestText}>
                      <h4 className={styles.requestTitle}>{request.title}</h4>
                      <p className={styles.requestMeta}>{request.meta}</p>
                    </div>
                  </div>
                  <div className={styles.requestStatusWrap}>
                    <span className={`${styles.statusBadge} ${styles[`statusBadge${request.tone}`]}`}>
                      {request.status}
                    </span>
                    <ChevronRight className={styles.requestChevron} size={16} aria-hidden="true" />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.sideColumn}>
            <div className={styles.ctaCard}>
              <div className={styles.ctaGlow} aria-hidden="true" />
              <div className={styles.ctaContent}>
                <h3 className={styles.ctaTitle}>Không tìm thấy câu trả lời?</h3>
                <p className={styles.ctaDescription}>
                  Đội ngũ chuyên gia của RoboPremium luôn sẵn sàng hỗ trợ bạn 24/7 cho mọi vấn đề kỹ thuật hoặc đơn hàng.
                </p>
                <button type="button" className={styles.ctaButton}>
                  <Plus size={20} aria-hidden="true" />
                  Gửi yêu cầu mới
                </button>
              </div>
            </div>

            <div className={styles.contactCard}>
              <span className={styles.contactLabel}>Kênh liên hệ trực tiếp</span>

              <div className={styles.contactRow}>
                <div className={styles.contactIcon}>
                  <Phone size={18} aria-hidden="true" />
                </div>
                <div className={styles.contactText}>
                  <p className={styles.contactTitle}>1900 8888</p>
                  <p className={styles.contactSubtitle}>Hotline miễn phí 24/7</p>
                </div>
              </div>

              <div className={styles.contactRow}>
                <div className={styles.contactIcon}>
                  <Mail size={18} aria-hidden="true" />
                </div>
                <div className={styles.contactText}>
                  <p className={styles.contactTitle}>support@robopremium.vn</p>
                  <p className={styles.contactSubtitle}>Phản hồi trong 2 giờ</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <CustomerFooter />
    </>
  );
}

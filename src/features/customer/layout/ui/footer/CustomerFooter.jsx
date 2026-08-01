"use client";

import Link from "next/link";
import Image from "next/image";
import { useSection } from "@/features/content/logic/hooks/useContentData";

const INFO_LINKS = [
  { label: "Robot Hút Bụi", href: "/products/robot-hut-bui" },
  { label: "Máy Hút Bụi", href: "/products/may-hut-bui-lau-nha" },
  { label: "Roborock App", href: "#app" },
  { label: "Cửa Hàng", href: "/store" },
  { label: "Liên Hệ", href: "#contact" },
];

const SUPPORT_LINKS = [
  { label: "Mua Ở Đâu", href: "/store" },
  { label: "So Sánh Robot Hút Bụi", href: "#compare/robot-hut-bui" },
  { label: "So Sánh Máy Hút Bụi", href: "#compare/may-hut-bui" },
  { label: "Tra Cứu Bảo Hành", href: "#warranty-check" },
  { label: "FAQs", href: "#faqs" },
];

const POLICY_LINKS = [
  { label: "Chính sách quyền riêng tư", href: "#privacy-policy" },
  { label: "Chính sách hoàn tiền", href: "#refund-policy" },
  { label: "Điều khoản dịch vụ", href: "#terms" },
  { label: "Chính sách vận chuyển", href: "#shipping-policy" },
  { label: "Thông tin liên hệ", href: "#contact" },
];

export default function CustomerFooter({ initialSection = null }) {
  const { data: fetchedSection } = useSection(initialSection ? "" : "layout.customer-footer", initialSection);
  const logoSection = initialSection || fetchedSection;
  const logoUrl =
    logoSection?.imageUrl ||
    logoSection?.desktopImageUrl ||
    logoSection?.heroImageUrl ||
    logoSection?.media?.find((item) => item?.role === "logo")?.url ||
    "https://roborock.com.vn/cdn/shop/files/logo.png?v=1724140218";

  return (
    <footer className="site-footer" id="tin-tuc">
      <div className="footer-main">
        <div className="footer-left">
          <div className="footer-logo-wrap">
            <Link prefetch={false} href="/" aria-label="Roborock Vietnam">
              {logoUrl ? (
                <Image src={logoUrl} alt={logoSection?.title || "Roborock Vietnam"} className="footer-logo" width={80} height={80} />
              ) : (
                <span className="footer-logo-text">Roborock</span>
              )}
            </Link>
          </div>

          <div className="footer-nav-columns">
            <div className="footer-nav-col">
              <h4 className="footer-col-heading">Thông tin</h4>
              <ul className="footer-col-list">
                {INFO_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link prefetch={false} href={link.href} className="footer-col-link">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-nav-col">
              <h4 className="footer-col-heading">Hỗ trợ</h4>
              <ul className="footer-col-list">
                {SUPPORT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link prefetch={false} href={link.href} className="footer-col-link">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-right">
          <p className="footer-newsletter-heading">
            Đăng ký để nhận cập nhật<br />mới nhất từ Roborock!
          </p>

          <div className="footer-socials">
            <a href="https://facebook.com" aria-label="Facebook" className="footer-social-link" target="_blank" rel="noopener noreferrer">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M9.03153 23L9 13H5V9H9V6.5C9 2.7886 11.2983 1 14.6091 1C16.1951 1 17.5581 1.11807 17.9553 1.17085V5.04948L15.6591 5.05052C13.8584 5.05052 13.5098 5.90614 13.5098 7.16171V9H18.75L16.75 13H13.5098V23H9.03153Z" fill="white"/>
              </svg>
            </a>
            <a href="https://instagram.com" aria-label="Instagram" className="footer-social-link" target="_blank" rel="noopener noreferrer">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M12 2.98C14.94 2.98 15.28 2.99 16.44 3.04C17.14 3.04 17.83 3.18 18.48 3.42C18.96 3.6 19.39 3.88 19.75 4.24C20.12 4.59 20.4 5.03 20.57 5.51C20.81 6.16 20.94 6.85 20.95 7.55C21 8.71 21.01 9.06 21.01 12C21.01 14.94 21 15.28 20.95 16.44C20.95 17.14 20.81 17.83 20.57 18.48C20.39 18.95 20.11 19.39 19.75 19.75C19.39 20.11 18.96 20.39 18.48 20.57C17.83 20.81 17.14 20.94 16.44 20.95C15.28 21 14.93 21.01 12 21.01C9.07 21.01 8.72 21 7.55 20.95C6.85 20.95 6.16 20.81 5.51 20.57C5.03 20.39 4.6 20.11 4.24 19.75C3.87 19.4 3.59 18.96 3.42 18.48C3.18 17.83 3.05 17.14 3.04 16.44C2.99 15.28 2.98 14.93 2.98 12C2.98 9.07 2.99 8.72 3.04 7.55C3.04 6.85 3.18 6.16 3.42 5.51C3.6 5.03 3.88 4.6 4.24 4.24C4.59 3.87 5.03 3.59 5.51 3.42C6.16 3.18 6.85 3.05 7.55 3.04C8.71 2.99 9.06 2.98 12 2.98ZM12 1C9.01 1 8.64 1.01 7.47 1.07C6.56 1.09 5.65 1.26 4.8 1.58C4.07 1.86 3.4 2.3 2.85 2.85C2.3 3.41 1.86 4.07 1.58 4.8C1.26 5.65 1.09 6.56 1.07 7.47C1.02 8.64 1 9.01 1 12C1 14.99 1.01 15.36 1.07 16.53C1.09 17.44 1.26 18.35 1.58 19.2C1.86 19.93 2.3 20.6 2.85 21.15C3.41 21.7 4.07 22.14 4.8 22.42C5.65 22.74 6.56 22.91 7.47 22.93C8.64 22.98 9.01 23 12 23C14.99 23 15.36 22.99 16.53 22.93C17.44 22.91 18.35 22.74 19.2 22.42C19.93 22.14 20.6 21.7 21.15 21.15C21.7 20.59 22.14 19.93 22.42 19.2C22.74 18.35 22.91 17.44 22.93 16.53C22.98 15.36 23 14.99 23 12C23 9.01 22.99 8.64 22.93 7.47C22.91 6.56 22.74 5.65 22.42 4.8C22.14 4.07 21.7 3.4 21.15 2.85C20.59 2.3 19.93 1.86 19.2 1.58C18.35 1.26 17.44 1.09 16.53 1.07C15.36 1.02 14.99 1 12 1ZM12 6.35C10.88 6.35 9.79 6.68 8.86 7.3C7.93 7.92 7.21 8.8 6.78 9.84C6.35 10.87 6.24 12.01 6.46 13.1C6.68 14.2 7.22 15.2 8.01 15.99C8.8 16.78 9.81 17.32 10.9 17.54C12 17.76 13.13 17.65 14.16 17.22C15.19 16.79 16.07 16.07 16.7 15.14C17.32 14.21 17.65 13.12 17.65 12C17.65 10.5 17.05 9.06 16 8.01C14.94 6.95 13.5 6.36 12.01 6.36L12 6.35ZM12 15.67C11.27 15.67 10.57 15.45 9.96 15.05C9.36 14.65 8.89 14.07 8.61 13.4C8.33 12.73 8.26 11.99 8.4 11.28C8.54 10.57 8.89 9.92 9.4 9.4C9.91 8.88 10.57 8.54 11.28 8.4C11.99 8.26 12.73 8.33 13.4 8.61C14.07 8.89 14.64 9.36 15.05 9.96C15.45 10.56 15.67 11.27 15.67 12C15.67 12.97 15.28 13.91 14.6 14.59C13.91 15.28 12.98 15.66 12.01 15.66L12 15.67ZM17.87 7.45C18.6 7.45 19.19 6.86 19.19 6.13C19.19 5.4 18.6 4.81 17.87 4.81C17.14 4.81 16.55 5.4 16.55 6.13C16.55 6.86 17.14 7.45 17.87 7.45Z" fill="white"/>
              </svg>
            </a>
            <a href="https://youtube.com" aria-label="YouTube" className="footer-social-link" target="_blank" rel="noopener noreferrer">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <g clipPath="url(#yt-clip)">
                  <path d="M23.8 7.6C23.8 7.6 23.6 5.9 22.8 5.2C21.9 4.2 20.9 4.2 20.4 4.2C17 4 12 4 12 4C12 4 7 4 3.6 4.2C3.1 4.3 2.1 4.3 1.2 5.2C0.5 5.9 0.2 7.6 0.2 7.6C0.2 7.6 0 9.5 0 11.5V13.3C0 15.2 0.2 17.2 0.2 17.2C0.2 17.2 0.4 18.9 1.2 19.6C2.1 20.6 3.3 20.5 3.8 20.6C5.7 20.8 12 20.8 12 20.8C12 20.8 17 20.8 20.4 20.5C20.9 20.4 21.9 20.4 22.8 19.5C23.5 18.8 23.8 17.1 23.8 17.1C23.8 17.1 24 15.2 24 13.2V11.4C24 9.5 23.8 7.6 23.8 7.6ZM9.5 15.5V8.8L16 12.2L9.5 15.5Z" fill="white"/>
                </g>
                <defs>
                  <clipPath id="yt-clip"><rect width="24" height="24" fill="white"/></clipPath>
                </defs>
              </svg>
            </a>
            <a href="https://tiktok.com" aria-label="TikTok" className="footer-social-link" target="_blank" rel="noopener noreferrer">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <g clipPath="url(#tt-clip)">
                  <path d="M10.6315 8.937V13.059C10.1123 12.9221 9.56911 12.9034 9.0418 13.0044C8.5145 13.1054 8.01657 13.3234 7.58473 13.6424C7.15288 13.9613 6.79813 14.3732 6.54661 14.8475C6.2951 15.3218 6.15324 15.8466 6.13148 16.383C6.10175 16.8449 6.17125 17.3078 6.33531 17.7405C6.49938 18.1733 6.7542 18.5659 7.08266 18.892C7.41111 19.2181 7.80557 19.4701 8.23952 19.631C8.67346 19.7919 9.13684 19.8581 9.59848 19.825C10.0648 19.8608 10.5333 19.7949 10.9717 19.6319C11.41 19.4689 11.8078 19.2126 12.1374 18.8809C12.4671 18.5491 12.7208 18.1498 12.881 17.7104C13.0413 17.271 13.1042 16.8021 13.0655 16.336V0H17.1425C17.8355 4.315 19.9935 5.316 22.8825 5.778V9.913C20.8804 9.74881 18.9491 9.09645 17.2575 8.013V16.18C17.2575 19.88 15.0675 24 9.63048 24C8.61045 23.9955 7.60156 23.7875 6.66297 23.3881C5.72437 22.9886 4.87496 22.4059 4.16451 21.6739C3.45407 20.942 2.89689 20.0755 2.52563 19.1254C2.15438 18.1754 1.97652 17.1607 2.00248 16.141C2.03479 15.0794 2.29174 14.0366 2.75639 13.0815C3.22105 12.1265 3.88285 11.2807 4.69819 10.6C5.51352 9.9193 6.46387 9.41915 7.48658 9.1325C8.50929 8.84586 9.58114 8.77923 10.6315 8.937Z" fill="white"/>
                </g>
                <defs>
                  <clipPath id="tt-clip"><rect width="24" height="24" fill="white"/></clipPath>
                </defs>
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-copyright-bar">
        <div className="footer-copyright-inner">
          <p className="footer-copyright-text">
            © 2026 Roborock Vietnam - CÔNG TY TNHH THIẾT BỊ THÔNG MINH O-TECH VIỆT NAM là nhà phân phối độc quyền. Do Shopify cung cấp
          </p>
          <ul className="footer-policy-list">
            {POLICY_LINKS.map((link) => (
              <li key={link.label}>
                <Link prefetch={false} href={link.href} className="footer-policy-link">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

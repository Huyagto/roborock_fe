"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./ProductDetailPage.module.css";
import { useProducts } from "@/features/customer/api/customerData";
import { useCart } from "@/features/customer/cart/hooks/useCart";

const PRODUCT = {
  category: "Máy Hút Bụi Lau Nhà",
  categoryHref: "/products/may-hut-bui-lau-nha",
  name: "Roborock F25 RT Gen 2",
  price: "7.490.000₫",
  colors: [{ label: "Trắng", hex: "#FFF" }],
  description:
    "Roborock F25 RT Gen 2 là máy hút bụi lau sàn thông minh với lực hút mạnh 20.000 Pa, làm sạch hiệu quả bụi bẩn và tóc trên nhiều bề mặt. Máy tích hợp chống rối, bánh xe linh hoạt dễ di chuyển và hệ thống tự giặt, sấy con lăn 90°C, giúp luôn sạch sẽ, khô ráo và hạn chế mùi hôi.",
  images: [
    "https://api.builder.io/api/v1/image/assets/TEMP/65968cea59389a135505c3113cc09f872bfef5d2?width=1850",
    "https://api.builder.io/api/v1/image/assets/TEMP/aa28a883901a538f90ad702993b0513da373209f?width=1850",
    "https://api.builder.io/api/v1/image/assets/TEMP/4ec3779b841df4846f3091ec00f4dd9fdbe03a84?width=1850",
    "https://api.builder.io/api/v1/image/assets/TEMP/8b48b45ebda782a12e86eb87b0642b07a910955b?width=1850",
  ],
};

const ACCORDION_ITEMS = [
  {
    id: "dac-diem",
    title: "Đặc Điểm Nổi Bật",
    content:
      "Lực hút 20.000 Pa mạnh mẽ, công nghệ chống rối Jawscrapers tiên tiến, hệ thống tự giặt và sấy con lăn ở nhiệt độ cao 90°C, bánh xe đa hướng linh hoạt, công nghệ FlatReach 2.0 dễ dàng vào các góc khuất, thời gian hoạt động lên đến 35 phút.",
  },
  {
    id: "thong-so",
    title: "Thông Số Kỹ Thuật",
    content:
      "Lực hút: 20.000 Pa | Dung tích bình chứa bụi: 0.8L | Dung tích bình nước: 0.9L | Thời gian sạc: 3.5 giờ | Thời gian hoạt động: ~35 phút | Kết nối: Roborock App | Kích thước: 286 × 108 × 1153 mm | Trọng lượng: 4.8 kg | Màu sắc: Trắng.",
  },
  {
    id: "tron-bo",
    title: "Trọn Bộ Sản Phẩm",
    content:
      "1 × Thân máy Roborock F25 RT Gen 2 | 1 × Bàn chải con lăn | 1 × Bộ sạc | 1 × Bình đựng nước sạch | 1 × Hướng dẫn sử dụng | 1 × Tấm lọc HEPA.",
  },
];

const FEATURE_IMAGES = [
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/aa28a883901a538f90ad702993b0513da373209f?width=3648",
    alt: "Hiệu quả làm sạch đến từng cây - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/4ec3779b841df4846f3091ec00f4dd9fdbe03a84?width=3648",
    alt: "Công nghệ chống rối tân tiến Jawscrapers - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/8b018a9559439628cd124b2ee22b0bc181dca8af?width=3648",
    alt: "Con lăn bọc vải cao cấp - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/8b48b45ebda782a12e86eb87b0642b07a910955b?width=3648",
    alt: "Thiết bị tự sạch cổ phần chuyển động liên hoàn - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/34c0c21707b821629e2690748fd215d4b22f7354?width=3648",
    alt: "Khả năng điều hướng mượt mà - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/8a5766e4534f0e732f34e650d7c8afd4b4a26b9e?width=3648",
    alt: "Công nghệ FlatReach 2.0 - Roborock F25 RT Gen 2",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/d4cdd725bd7d188fa96343c187b366486297b12d?width=3648",
    alt: "Tự giặt và sấy con lăn với nhiệt cao 90°C - Roborock F25 RT Gen 2",
  },
];

const FAQ_ITEMS = [
  {
    id: "faq-1",
    question: "Roborock F25 RT Gen 2 có lực hút bao nhiêu Pa?",
    answer:
      "Roborock F25 RT Gen 2 được trang bị lực hút mạnh mẽ lên đến 20.000 Pa, giúp làm sạch hiệu quả bụi bẩn, tóc và các loại chất bẩn cứng đầu trên nhiều loại bề mặt sàn.",
  },
  {
    id: "faq-2",
    question: "Công nghệ chống rối Jawscrapers hoạt động như thế nào?",
    answer:
      "Công nghệ Jawscrapers sử dụng cơ chế cắt tóc và sợi chỉ quấn vào con lăn một cách tự động, giúp con lăn luôn sạch và duy trì hiệu suất hút tối đa trong suốt quá trình sử dụng.",
  },
  {
    id: "faq-3",
    question: "Máy có tự giặt con lăn không?",
    answer:
      "Có. Roborock F25 RT Gen 2 tích hợp hệ thống tự giặt và sấy con lăn ở nhiệt độ cao 90°C, giúp tiêu diệt vi khuẩn, loại bỏ mùi hôi và giữ cho con lăn luôn sạch sẽ sau mỗi lần sử dụng.",
  },
  {
    id: "faq-4",
    question: "Thời gian hoạt động của máy là bao lâu?",
    answer:
      "Máy có thể hoạt động liên tục khoảng 35 phút sau mỗi lần sạc đầy. Thời gian sạc pin hoàn toàn khoảng 3.5 giờ.",
  },
  {
    id: "faq-5",
    question: "Công nghệ FlatReach 2.0 là gì?",
    answer:
      "FlatReach 2.0 là công nghệ độc quyền của Roborock cho phép đầu máy có thể vào sâu dưới gầm giường, sofa và các khu vực có độ cao thấp, giúp làm sạch toàn diện mà không cần di chuyển đồ đạc.",
  },
];

const RELATED_PRODUCTS = [
  {
    id: 1,
    name: "Roborock F25 RT",
    vendor: "Roborock Vietnam",
    price: "6.990.000₫",
    badge: "Best Seller",
    rating: "5.0",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/53873fc8839d7f325feea3c97292f7acbfb17f42?width=832",
    swatchColor: "#FFF",
    href: "/products/may-hut-bui-lau-nha",
  },
  {
    id: 2,
    name: "Roborock F25",
    vendor: "Roborock Vietnam",
    price: "8.990.000₫",
    badge: "Best Seller",
    rating: "5.0",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/53873fc8839d7f325feea3c97292f7acbfb17f42?width=832",
    swatchColor: "#000",
    href: "/products/may-hut-bui-lau-nha",
  },
  {
    id: 3,
    name: "Roborock F25 ACE",
    vendor: "Roborock Vietnam",
    price: "12.990.000₫",
    badge: "Best Seller",
    rating: "5.0",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/5a7b98f441ac0ce68b8c244dd637e05708e20caa?width=832",
    swatchColor: "#000",
    href: "/products/may-hut-bui-lau-nha",
  },
];

const BLOG_POSTS = [
  {
    id: 1,
    category: "Công nghệ",
    date: "23/06/2026",
    comments: 0,
    title: "Khai trương Roborock Authorized Store Thanh Hóa với nhiều ưu đãi hấp dẫn",
    excerpt:
      "Ngày 17/06, Roborock Authorized Store Thanh Hóa chính thức đi vào hoạt động tại trung tâm thành phố. Sự kiện đánh dấu bước tiến mới trong chiến lược mở rộng hệ thống cửa hàng của Roborock tại Việt Nam, đồng...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/a5a9d3c0dbb4c73320f17feb2e2183848942386b?width=1136",
    href: "#",
  },
  {
    id: 2,
    category: "Tư vấn chọn mua",
    date: "20/06/2026",
    comments: 0,
    title: "Kinh nghiệm chọn mua robot hút bụi dưới 15 triệu đồng cho gia đình hiện đại",
    excerpt:
      "Nếu muốn mua robot hút bụi lau nhà giá dưới 15 triệu đồng, bạn nên ưu tiên các model có lực hút mạnh, hệ thống chống rối hiệu quả, điều hướng LiDAR và dock sạc đa năng tự động. Đặc...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/3ec2243c3174f80b5985498c0d38edb08a0de3d3?width=1136",
    href: "#",
  },
  {
    id: 3,
    category: "Tư vấn chọn mua",
    date: "20/06/2026",
    comments: 0,
    title: "Robot hút bụi Roborock nào dễ sử dụng cho người lớn tuổi?",
    excerpt:
      "Nếu ưu tiên tiêu chí dễ dùng, ít phải thao tác và hạn chế bảo trì, Roborock Qrevo 2 Pro là lựa chọn phù hợp nhất cho người lớn tuổi. Trong khi đó, Qrevo S Pro phù hợp với người...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/4f0202803a0cba5070ef264f5985d22484c7c3a0?width=1136",
    href: "#",
  },
];

function StarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M7 0L8.653 5.08623H14L9.674 8.23029L11.3271 13.3155L7 10.1714L2.67403 13.3155L4.32597 8.22924L0 5.08518H5.347L7 0Z"
        fill="#F59E0B"
      />
    </svg>
  );
}

function ChevronDownIcon({ className }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="#343538"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M15.1111 7.77794C15.1111 8.14665 14.9203 8.48714 14.6081 8.67571L4.23774 14.9612C4.07285 15.0607 3.88826 15.111 3.70366 15.111C3.52737 15.111 3.35107 15.0659 3.1924 14.9748C2.86781 14.7883 2.66663 14.4406 2.66663 14.0634V1.49241C2.66663 1.11528 2.86781 0.767483 3.1924 0.581012C3.51699 0.393494 3.91729 0.39978 4.23774 0.594629L14.6081 6.88011C14.9203 7.06869 15.1111 7.40918 15.1111 7.77794Z"
        fill="#343538"
      />
    </svg>
  );
}

function PrevArrowIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path
        d="M12.8333 5.5L7.33331 11L12.8333 16.5"
        stroke="#343538"
        strokeWidth="1.375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NextArrowIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path
        d="M9.16669 5.5L14.6667 11L9.16669 16.5"
        stroke="#343538"
        strokeWidth="1.375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M5.33325 0.666016V3.40479M10.6666 0.666016V3.40479M14.4999 6.33268H1.49994M6.93325 14.666H9.06659C11.0268 14.666 12.0069 14.666 12.7556 14.2845C13.4141 13.9489 13.9496 13.4135 14.2851 12.7549C14.6666 12.0062 14.6666 11.0262 14.6666 9.06602V7.93269C14.6666 5.9725 14.6666 4.99241 14.2851 4.24372C13.9496 3.58515 13.4141 3.04972 12.7556 2.71416C12.0069 2.33268 11.0268 2.33268 9.06659 2.33268H6.93325C4.97307 2.33268 3.99298 2.33268 3.24429 2.71416C2.58572 3.04972 2.05029 3.58515 1.71473 4.24372C1.33325 4.99241 1.33325 5.9725 1.33325 7.93268V9.06602C1.33325 11.0262 1.33325 12.0062 1.71473 12.7549C2.05029 13.4135 2.58572 13.9489 3.24429 14.2845C3.99298 14.666 4.97307 14.666 6.93325 14.666Z"
        stroke="#343538"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M5.33325 6.66732H10.6666M5.33325 9.33398H7.99992M14.6666 8.00065C14.6666 11.6826 11.6818 14.6673 7.99992 14.6673C7.24034 14.6673 6.58895 14.5592 5.9841 14.3428C5.41245 14.1383 5.12661 14.0361 5.01693 14.0103C4.00499 13.7723 3.58519 14.4658 2.71302 14.6112C2.28464 14.6825 1.90348 14.3318 1.93903 13.899C1.97011 13.5205 2.23184 13.1626 2.33628 12.7992C2.5534 12.0436 2.25878 11.4708 1.94752 10.7989C1.55335 9.94796 1.33325 8.99998 1.33325 8.00065C1.33325 4.31875 4.31802 1.33398 7.99992 1.33398C11.6818 1.33398 14.6666 4.31875 14.6666 8.00065Z"
        stroke="#343538"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProductDetailPage({ categorySlug, productSlug } = {}) {
  const [activeImage, setActiveImage] = useState(0);
  const [openAccordion, setOpenAccordion] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [relatedOffset, setRelatedOffset] = useState(0);
  const { addItem } = useCart();
  const { data: products = [], status } = useProducts();
  const dbProduct =
    products.find((item) => item.slug === productSlug || String(item.id) === String(productSlug)) ||
    products.find((item) => item.categorySlug === categorySlug) ||
    null;
  const relatedProducts = products.filter((item) => item.id !== dbProduct?.id).slice(0, 6);
  const productData = dbProduct
    ? {
        ...PRODUCT,
        category: dbProduct.categoryName || PRODUCT.category,
        categoryHref: dbProduct.categorySlug ? `/products/${dbProduct.categorySlug}` : PRODUCT.categoryHref,
        name: dbProduct.name,
        price: dbProduct.price,
        description: dbProduct.description || PRODUCT.description,
        images: dbProduct.images.map((image) => image.url),
      }
    : null;

  const maxRelatedOffset = Math.max(0, relatedProducts.length - 3);

  if (status === "ready" && (!productData || !productData.images.length)) return null;
  if (!productData || !productData.images.length) return null;

  function toggleAccordion(id) {
    setOpenAccordion((prev) => (prev === id ? null : id));
  }

  function toggleFaq(id) {
    setOpenFaq((prev) => (prev === id ? null : id));
  }

  function getNumericPrice(value) {
    const normalizedPrice = String(value || "").replace(/[^\d]/g, "");
    return normalizedPrice ? Number(normalizedPrice) : 0;
  }

  function handleBuyNow() {
    const source = dbProduct?.source || dbProduct || {};
    addItem({
      id: String(dbProduct?.id || dbProduct?.slug || productData.name),
      image: productData.images[activeImage] || productData.images[0] || "",
      name: productData.name,
      sku: source.sku || dbProduct?.slug || "ROBOROCK",
      price: getNumericPrice(source.priceOnline ?? source.price ?? productData.price),
      qty: 1,
      active: true,
    });
  }

  return (
    <>
      {/* Announcement bar */}
      <div className={styles.announcementBar}>
        <p className={styles.announcementText}>
          Qrevo 2 Pro | Dẫn đầu tính năng - Chinh phục tầm giá &gt;&gt; Tìm hiểu thêm &lt;&lt;
        </p>
      </div>

      {/* Product hero: gallery + info */}
      <section className={styles.productSection}>
        <div className={styles.gallery}>
          <div className={styles.thumbnailStrip}>
            {productData.images.map((src, idx) => (
              <button
                key={idx}
                className={`${styles.thumbnail} ${idx === activeImage ? styles.thumbnailActive : ""}`}
                onClick={() => setActiveImage(idx)}
                aria-label={`Xem ảnh ${idx + 1}`}
              >
                <img src={src} alt={`${productData.name} ảnh ${idx + 1}`} className={styles.thumbnailImg} />
              </button>
            ))}
          </div>
          <div className={styles.mainImageWrapper}>
            <img
              src={productData.images[activeImage] || productData.images[0]}
              alt={productData.name}
              className={styles.mainImage}
            />
          </div>
        </div>

        <div className={styles.productInfo}>
          <Link href={productData.categoryHref} className={styles.productCategory}>
            {productData.category}
          </Link>

          <div className={styles.productTitleRow}>
            <h1 className={styles.productTitle}>{productData.name}</h1>
            <span className={styles.productPrice}>{productData.price}</span>
          </div>

          <div className={styles.colorPicker}>
            <span className={styles.colorLabel}>
              Màu sắc: <strong>{productData.colors[0].label}</strong>
            </span>
            <div className={styles.colorSwatches}>
              {productData.colors.map((color) => (
                <div
                  key={color.label}
                  className={`${styles.swatch} ${styles.swatchActive}`}
                  style={{ background: color.hex }}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          <p className={styles.productDescription}>{productData.description}</p>

          <button className={styles.buyButton} type="button" onClick={handleBuyNow}>
            Mua ngay
          </button>

          <div className={styles.shareRow}>
            <span className={styles.shareLabel}>Share:</span>
            <div className={styles.shareIcons}>
              {/* Facebook */}
              <button className={styles.shareIconBtn} aria-label="Chia sẻ Facebook">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M6.77365 17.25L6.75 9.75H3.75V6.75H6.75V4.875C6.75 2.09145 8.47373 0.75 10.9568 0.75C12.1463 0.75 13.1686 0.838553 13.4665 0.878138V3.78711L11.7443 3.78789C10.3938 3.78789 10.1323 4.4296 10.1323 5.37128V6.75H14.0625L12.5625 9.75H10.1323V17.25H6.77365Z"
                    fill="#343538"
                  />
                </svg>
              </button>
              {/* X / Twitter */}
              <button className={styles.shareIconBtn} aria-label="Chia sẻ X">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M10.4238 7.85093L16.0004 1.5H14.6765L9.83055 7.01416L5.96503 1.5H1.5L7.35137 9.83677L1.5 16.5H2.8239L7.93838 10.6736L12.0225 16.5H16.4875M3.2985 2.47419H5.32806L14.6765 15.5695H12.6469"
                    fill="#343538"
                  />
                </svg>
              </button>
              {/* Pinterest */}
              <button className={styles.shareIconBtn} aria-label="Chia sẻ Pinterest">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M9 0.75C4.4625 0.75 0.75 4.4625 0.75 9C0.75 12.5063 2.95 15.4625 5.975 16.7C5.90625 16.0813 5.8375 15.05 5.975 14.3625C6.1125 13.7437 6.9375 10.2375 6.9375 10.2375C6.9375 10.2375 6.73125 9.68752 6.73125 9C6.73125 7.83127 7.41875 7.00625 8.24378 7.00625C8.93122 7.00625 9.27503 7.55625 9.27503 8.175C9.27503 8.86252 8.79375 9.96247 8.5875 10.925C8.38125 11.75 9 12.4375 9.825 12.4375C11.2688 12.4375 12.4375 10.925 12.4375 8.65628C12.4375 6.6625 10.9937 5.2875 9 5.2875C6.6625 5.2875 5.2875 7.075 5.2875 8.86252C5.2875 9.54998 5.5625 10.3063 5.90625 10.7188C5.975 10.7875 5.975 10.8562 5.975 10.925C5.90625 11.2 5.76875 11.75 5.76875 11.8875C5.7 12.025 5.63125 12.0938 5.49375 12.025C4.4625 11.5438 3.84375 10.0312 3.84375 8.86252C3.84375 6.25 5.76875 3.84375 9.27503 3.84375C12.1625 3.84375 14.3625 5.90625 14.3625 8.5875C14.3625 11.4062 12.575 13.7438 10.1 13.7438C9.27502 13.7438 8.45002 13.3313 8.175 12.7813C8.175 12.7813 7.7625 14.3625 7.69372 14.775C7.4875 15.4625 7.00625 16.3562 6.6625 16.9063C7.35 17.1125 8.175 17.25 9 17.25C13.5375 17.25 17.25 13.5375 17.25 9C17.25 4.4625 13.5375 0.75 9 0.75Z"
                    fill="#343538"
                  />
                </svg>
              </button>
              {/* Email */}
              <button className={styles.shareIconBtn} aria-label="Chia sẻ qua Email">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M2.0475 1.15875C2.85 0.75 3.9 0.75 6 0.75H12C14.1 0.75 15.15 0.75 15.9525 1.15875C16.6581 1.51827 17.2317 2.09192 17.5912 2.7975C18 3.6 18 4.65 18 6.75V11.0753C18 13.1753 18 14.2253 17.5912 15.0278C17.2319 15.7336 16.6582 16.3075 15.9525 16.6672C15.15 17.0753 14.1 17.0753 12 17.0753H6C3.9 17.0753 2.85 17.0753 2.0475 16.6672C1.34181 16.3075 0.768142 15.7336 0.40875 15.0278C0 14.2253 0 13.1753 0 11.0753V6.75C0 4.65 0 3.6 0.40875 2.7975C0.76827 2.09192 1.34192 1.51827 2.0475 1.15875ZM4.2885 5.09625C3.62206 4.65278 2.72786 4.83437 2.27916 5.49625C1.8305 6.15813 2.01487 7.05938 2.68131 7.50288L9 11.5938L15.3187 7.50288C15.9851 7.05938 16.1695 6.15813 15.7208 5.49625C15.2721 4.83437 14.3779 4.65278 13.7115 5.09625L9 8.15625L4.2885 5.09625Z"
                    fill="#343538"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Chi tiết sản phẩm */}
      <section className={styles.detailsSection}>
        <h2 className={styles.detailsHeading}>Chi Tiết Sản Phẩm</h2>
        <div className={styles.accordionList}>
          {ACCORDION_ITEMS.map((item) => (
            <div key={item.id} className={styles.accordionItem}>
              <button
                className={styles.accordionHeader}
                onClick={() => toggleAccordion(item.id)}
                aria-expanded={openAccordion === item.id}
              >
                <span className={styles.accordionTitle}>{item.title}</span>
                <ChevronDownIcon
                  className={`${styles.accordionIcon} ${openAccordion === item.id ? styles.accordionIconOpen : ""}`}
                />
              </button>
              {openAccordion === item.id && (
                <div className={styles.accordionBody}>{item.content}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Video */}
      <section className={styles.videoSection}>
        <img
          src="https://api.builder.io/api/v1/image/assets/TEMP/f2790fb423805f7e5a0aa80d474e75e879b91314?width=3840"
          alt="Video giới thiệu Roborock F25 RT Gen 2"
          className={styles.videoThumbnail}
        />
        <button className={styles.videoPlayBtn} aria-label="Phát video">
          <PlayIcon />
        </button>
      </section>

      {/* Feature images */}
      {FEATURE_IMAGES.map((feature, idx) => (
        <div key={idx} className={styles.featureSection}>
          <img src={feature.src} alt={feature.alt} className={styles.featureImage} />
        </div>
      ))}

      {/* FAQ */}
      <section className={styles.faqSection}>
        <h2 className={styles.faqHeading}>Hướng dẫn hỏi thường gặp (FAQ)</h2>
        <div className={styles.faqList}>
          {FAQ_ITEMS.map((item) => (
            <div key={item.id} className={styles.faqItem}>
              <button
                className={styles.faqHeader}
                onClick={() => toggleFaq(item.id)}
                aria-expanded={openFaq === item.id}
              >
                <span className={styles.faqQuestion}>{item.question}</span>
                <ChevronDownIcon
                  className={`${styles.accordionIcon} ${openFaq === item.id ? styles.accordionIconOpen : ""}`}
                />
              </button>
              {openFaq === item.id && (
                <div className={styles.faqAnswer}>{item.answer}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Related products */}
      <section className={styles.relatedSection}>
        <div className={styles.relatedHeader}>
          <h2 className={styles.relatedHeading}>Có Thể Bạn Sẽ Thích</h2>
          <div className={styles.carouselControls}>
            <button
              className={`${styles.carouselBtn} ${relatedOffset === 0 ? styles.carouselBtnDisabled : ""}`}
              onClick={() => setRelatedOffset((p) => Math.max(0, p - 1))}
              aria-label="Trang trước"
              disabled={relatedOffset === 0}
            >
              <PrevArrowIcon />
            </button>
            <button
              className={`${styles.carouselBtn} ${relatedOffset >= maxRelatedOffset ? styles.carouselBtnDisabled : ""}`}
              onClick={() => setRelatedOffset((p) => Math.min(maxRelatedOffset, p + 1))}
              aria-label="Trang sau"
              disabled={relatedOffset >= maxRelatedOffset}
            >
              <NextArrowIcon />
            </button>
          </div>
        </div>
        <div className={styles.carouselTrack}>
          {relatedProducts.map((product) => (
            <Link key={product.id} href={product.href} className={styles.productCard}>
              <div className={styles.productCardImageWrapper}>
                <img
                  src={product.image}
                  alt={product.name}
                  className={styles.productCardImage}
                />
              </div>
              {product.badge && (
                <div className={styles.productCardBadge}>
                  <span className={styles.productCardBadgeText}>{product.badge}</span>
                </div>
              )}
              <div className={styles.productCardRating}>
                <StarIcon />
                <span className={styles.productCardRatingScore}>{product.rating}</span>
              </div>
              <div className={styles.productCardInfo}>
                <p className={styles.productCardVendor}>{product.vendor}</p>
                <div className={styles.productCardNameRow}>
                  <span className={styles.productCardName}>{product.name}</span>
                  <span className={styles.productCardPrice}>{product.price}</span>
                </div>
                <div className={styles.productCardSwatches}>
                  <div
                    className={styles.productCardSwatch}
                    style={{ background: product.colors?.[0] || "#000" }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Blog */}
      <section className={styles.blogSection}>
        <h2 className={styles.blogHeading}>Blog Công Nghệ</h2>
        <div className={styles.blogGrid}>
          {BLOG_POSTS.map((post) => (
            <article key={post.id} className={styles.blogCard}>
              <div className={styles.blogImageWrapper}>
                <img src={post.image} alt={post.title} className={styles.blogImage} />
                <div className={styles.blogCategoryBadge}>
                  <span className={styles.blogCategoryText}>{post.category}</span>
                </div>
              </div>
              <div className={styles.blogMeta}>
                <span className={styles.blogMetaItem}>
                  <CalendarIcon />
                  {post.date}
                </span>
                <span className={styles.blogMetaDivider} />
                <span className={styles.blogMetaItem}>
                  <CommentIcon />
                  {post.comments} bình luận
                </span>
              </div>
              <h3 className={styles.blogTitle}>{post.title}</h3>
              <p className={styles.blogExcerpt}>{post.excerpt}</p>
              <Link href={post.href} className={styles.blogReadMore}>
                Đọc thêm
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Floating contact */}
      <div className={styles.floatingContact}>
        <a href="tel:" className={styles.floatingBtn} aria-label="Gọi điện">
          <svg className={styles.floatingIcon} viewBox="0 0 25 25" fill="none">
            <path
              d="M14.0625 2.08331C14.0625 2.08331 16.4932 2.30428 19.5868 5.39788C22.6803 8.49147 22.9014 10.9222 22.9014 10.9222"
              stroke="#1C274C"
              strokeWidth="1.5625"
              strokeLinecap="round"
            />
            <path
              d="M14.799 5.7663C14.799 5.7663 15.8302 6.06093 17.377 7.60772C18.9237 9.15453 19.2184 10.1857 19.2184 10.1857"
              stroke="#1C274C"
              strokeWidth="1.5625"
              strokeLinecap="round"
            />
            <path
              d="M16.2964 16.1913L16.7709 15.6919L15.638 14.6158L15.1635 15.1153L16.2964 16.1913ZM18.332 15.4816L20.3221 16.6271L21.1016 15.2729L19.1115 14.1274L18.332 15.4816ZM20.7062 19.002L19.2264 20.5599L20.3593 21.6359L21.8391 20.078L20.7062 19.002ZM18.3361 21.0591C16.8413 21.2067 12.941 21.0807 8.70748 16.6236L7.57459 17.6997C12.1885 22.5573 16.5897 22.8015 18.4895 22.614L18.3361 21.0591ZM8.70748 16.6236C4.66986 12.3727 3.99259 8.78703 3.90817 7.2143L2.34792 7.29804C2.45131 9.22432 3.2692 13.167 7.57459 17.6997L8.70748 16.6236ZM10.1401 9.70998L10.4389 9.39544L9.30599 8.31936L9.00723 8.63391L10.1401 9.70998ZM10.6736 5.47928L9.36009 3.62148L8.08427 4.52353L9.3978 6.38132L10.6736 5.47928ZM4.91427 3.22096L3.27927 4.9423L4.41216 6.01837L6.04716 4.29703L4.91427 3.22096Z"
              fill="#1C274C"
            />
          </svg>
        </a>
        <a href="#messenger" className={styles.floatingBtn} aria-label="Messenger">
          <svg className={styles.floatingIcon} viewBox="0 0 25 25" fill="none">
            <path
              d="M19.3133 5.68673C15.5504 1.92384 9.44967 1.92384 5.68678 5.68673C2.42975 8.94376 1.99186 13.9525 4.37337 17.6805L3.80878 20.5805C3.73821 20.943 4.05709 21.2619 4.41959 21.1913L7.31959 20.6267C11.0476 23.0082 16.0563 22.5703 19.3133 19.3133C23.0762 15.5504 23.0762 9.44962 19.3133 5.68673Z"
              stroke="black"
              strokeWidth="1.5625"
              strokeLinejoin="round"
            />
            <path
              d="M17.1036 10.8427L13.9733 13.9732L11.1191 11.119L7.98865 14.2494"
              stroke="black"
              strokeWidth="1.5625"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <a href="#zalo" className={styles.floatingBtn} aria-label="Zalo">
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/229d23f18befd562e0fc2fef51382c0917186f49?width=50"
            alt="Zalo"
            className={styles.floatingIcon}
          />
        </a>
        <a href="mailto:" className={styles.floatingBtn} aria-label="Email">
          <svg className={styles.floatingIcon} viewBox="0 0 25 25" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3.90625 5.46875L3.125 6.25V18.75L3.90625 19.5312H21.0938L21.875 18.75V6.25L21.0938 5.46875H3.90625ZM4.6875 8.01615V17.9688H20.3125V8.01589L12.4999 15.1183L4.6875 8.01615ZM19.0728 7.03125H5.92694L12.4999 13.0067L19.0728 7.03125Z"
              fill="#080341"
            />
          </svg>
        </a>
      </div>
    </>
  );
}

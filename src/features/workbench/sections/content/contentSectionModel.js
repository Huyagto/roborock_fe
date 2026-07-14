import { useEffect } from "react";
import { hasPermission } from "@/shared/lib/access";
import { CONTENT_FEATURES } from "@/shared/config/contentNavigation";

export const CONTENT_ENTRY_PERMISSIONS = [
  "product.read",
  "category.read",
  "banner.read",
  "video.read",
  "page_section.read",
];

export const PRODUCT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "OUT_OF_STOCK"];
export const PRODUCT_WORKFLOW_STATUS_OPTIONS = ["DRAFT", "PENDING_REVIEW", "ACTIVE", "TEMPORARILY_HIDDEN", "INACTIVE", "DISCONTINUED"];
export const CATEGORY_STATUS_OPTIONS = ["PUBLISHED", "DRAFT", "ARCHIVED"];
export const CONTENT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE"];
export const CMS_TABLE_PAGE_SIZE = 6;

export const PAGE_OPTIONS = [
  { value: "home", label: "Trang chủ" },
  { value: "product", label: "Trang sản phẩm" },
  { value: "introduce", label: "Trang giới thiệu" },
  { value: "promotion", label: "Trang khuyến mãi" },
  { value: "store", label: "Trang cửa hàng" },
];

export const CUSTOMER_PREVIEW_OPTIONS = [
  { value: "home", label: "Trang chủ", path: "/" },
  { value: "introduce", label: "Giới thiệu", path: "/introduce" },
  { value: "product", label: "Sản phẩm", path: "/products" },
  { value: "store", label: "Cửa hàng", path: "/store" },
];

export const VIDEO_SECTION_OPTIONS = [
  { value: "home.hero", label: "Hero trang chủ" },
  { value: "home.brand_video", label: "Video thương hiệu trang chủ" },
  { value: "hero", label: "Hero chung" },
  { value: "product-intro", label: "Giới thiệu sản phẩm" },
  { value: "brand-story", label: "Câu chuyện thương hiệu" },
];

export const SECTION_OPTIONS = [
  { value: "home.hero", page: "Trang chủ", label: "Hero đầu trang", note: "Tiêu đề, CTA và media hero." },
  { value: "home.cta", page: "Trang chủ", label: "Khám phá Roborock", note: "Nội dung giới thiệu và CTA trên trang chủ." },
  { value: "home.shop-the-look", page: "Trang chủ", label: "Không gian sản phẩm", note: "Ảnh không gian, tiêu đề và các sản phẩm nổi bật." },
  { value: "home.roborock-app", page: "Trang chủ", label: "Roborock App", note: "Nội dung và bộ ảnh giới thiệu ứng dụng." },
  { value: "introduce.hero", page: "Giới thiệu", label: "Hero giới thiệu", note: "Nội dung mở đầu trang giới thiệu." },
  { value: "introduce.story", page: "Giới thiệu", label: "Câu chuyện thương hiệu", note: "Text và media cho story section." },
  { value: "introduce.core-values", page: "Giới thiệu", label: "Giá trị cốt lõi", note: "Nội dung và hình ảnh giá trị thương hiệu." },
  { value: "introduce.timeline", page: "Giới thiệu", label: "Hành trình phát triển", note: "Nội dung các cột mốc phát triển." },
  { value: "introduce.award-logos", page: "Giới thiệu", label: "Giải thưởng", note: "Logo và nội dung giải thưởng." },
  { value: "product.brand-slideshow", page: "Sản phẩm", label: "Slideshow thương hiệu", note: "Ảnh slideshow trên trang danh sách sản phẩm." },
  { value: "products.read-more", page: "Sản phẩm", label: "Nội dung đọc thêm", note: "Nội dung và ảnh giới thiệu cuối trang sản phẩm." },
];

export const PRODUCT_EMPTY = {
  name: "",
  sku: "",
  brand: "",
  badge: "",
  shortDescription: "",
  description: "",
  categoryId: "",
  featuresText: "",
  specificationsText: "",
  priceOnline: "",
  pricePos: "",
  warrantyMonths: "24",
  metaTitle: "",
  metaDescription: "",
  displayStatus: "ACTIVE",
  isFeatured: false,
  sortOrder: 0,
};

export const CATEGORY_EMPTY = {
  name: "",
  description: "",
  heroAlt: "",
  parentId: "",
  sortOrder: 0,
  status: "PUBLISHED",
  image: null,
  heroImage: null,
};

export const BANNER_EMPTY = {
  pageKey: "home",
  title: "",
  subtitle: "",
  ctaText: "",
  ctaLink: "",
  alt: "",
  desktopImage: null,
  mobileImage: null,
  startAt: "",
  endAt: "",
  sortOrder: 0,
  status: "ACTIVE",
};

export const VIDEO_EMPTY = {
  sectionKey: "home.hero",
  title: "",
  description: "",
  videoUrl: "",
  video: null,
  poster: null,
  autoplay: false,
  muted: true,
  loop: false,
  sortOrder: 0,
  status: "ACTIVE",
};

export const SECTION_EMPTY = {
  eyebrow: "",
  title: "",
  subtitle: "",
  description: "",
  ctaLabel: "",
  ctaHref: "",
  imageUrl: "",
  imageAlt: "",
  sortOrder: 0,
  status: "ACTIVE",
};

export function hasFeatureAccess(user, item) {
  if (item.permissions?.length) {
    return item.permissions.some((permission) => hasPermission(user, permission));
  }

  if (!item.permission) return true;
  return hasPermission(user, item.permission);
}

export function normalizeItems(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

export function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatMoney(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0));
}

export function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 16);
}

export function previewPathFromPageKey(pageKey) {
  switch (pageKey) {
    case "home":
      return "/";
    case "introduce":
      return "/introduce";
    case "product":
      return "/products";
    case "store":
      return "/store";
    default:
      return "/";
  }
}

export function inferPageFromSection(sectionKey) {
  if (String(sectionKey || "").startsWith("introduce.")) return "introduce";
  if (String(sectionKey || "").startsWith("products.")) return "product";
  if (String(sectionKey || "").startsWith("store.")) return "store";
  return "home";
}

export function mapSectionMeta(sectionKey) {
  return SECTION_OPTIONS.find((item) => item.value === sectionKey) || null;
}

export function parseFeatureLines(value) {
  return String(value || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatFeatureLines(values) {
  return Array.isArray(values) ? values.join("\n") : "";
}

export function parseSpecificationLines(value) {
  return String(value || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label = "", detail = ""] = line.split(":");
      return { label: label.trim(), detail: detail.trim() };
    })
    .filter((item) => item.label);
}

export function formatSpecificationLines(values) {
  return Array.isArray(values)
    ? values.map((item) => `${item.label || ""}: ${item.detail || ""}`.trim()).join("\n")
    : "";
}

export function useDeferredRefresh(task, refreshKey) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void task();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshKey, task]);
}

export function buildBannerForm(item = {}) {
  return {
    pageKey: item.pageKey || "home",
    title: item.title || "",
    subtitle: item.subtitle || "",
    ctaText: item.ctaText || "",
    ctaLink: item.ctaLink || "",
    alt: item.alt || "",
    desktopImage: null,
    mobileImage: null,
    startAt: toDateInput(item.startAt),
    endAt: toDateInput(item.endAt),
    sortOrder: Number(item.sortOrder || 0),
    status: item.status || "ACTIVE",
  };
}

export function buildVideoForm(item = {}) {
  return {
    sectionKey: item.sectionKey || "home.hero",
    title: item.title || "",
    description: item.description || "",
    videoUrl: item.videoUrl || "",
    video: null,
    poster: null,
    autoplay: Boolean(item.autoplay),
    muted: item.muted === undefined ? true : Boolean(item.muted),
    loop: Boolean(item.loop),
    sortOrder: Number(item.sortOrder || 0),
    status: item.status || "ACTIVE",
  };
}

export function buildCategoryForm(item = {}) {
  return {
    name: item.name || "",
    description: item.description || "",
    heroAlt: item.heroAlt || "",
    parentId: item.parentId ? String(item.parentId) : "",
    sortOrder: Number(item.sortOrder || 0),
    status: item.status || "PUBLISHED",
    image: null,
    heroImage: null,
  };
}

export function buildProductForm(item = {}) {
  return {
    name: item.name || "",
    sku: item.sku || "",
    brand: item.brand || "",
    badge: item.badge || "",
    shortDescription: item.shortDescription || "",
    description: item.description || "",
    categoryId: item.categoryId ? String(item.categoryId) : "",
    featuresText: formatFeatureLines(item.features),
    specificationsText: formatSpecificationLines(item.specifications),
    priceOnline: item.priceOnline || "",
    pricePos: item.pricePos || "",
    warrantyMonths: String(item.warrantyMonths ?? 24),
    metaTitle: item.metaTitle || "",
    metaDescription: item.metaDescription || "",
    displayStatus: item.displayStatus || "ACTIVE",
    isFeatured: Boolean(item.isFeatured),
    sortOrder: Number(item.sortOrder || 0),
  };
}

export function buildSectionForm(item = {}) {
  const media = Array.isArray(item.media) ? item.media : [];
  const imageMedia = media.find((entry) => entry?.role === "background" || entry?.mediaType === "IMAGE");
  const videoMedia = media.find((entry) => entry?.role === "video" || entry?.mediaType === "VIDEO");

  return {
    eyebrow: item.eyebrow || "",
    title: item.title || "",
    subtitle: item.subtitle || "",
    description: item.description || "",
    ctaLabel: item.ctaLabel || "",
    ctaHref: item.ctaHref || "",
    imageUrl: item.imageUrl || item.desktopImageUrl || item.heroImageUrl || imageMedia?.url || "",
    videoUrl: item.videoUrl || videoMedia?.url || "",
    posterUrl: item.posterUrl || videoMedia?.posterUrl || "",
    sortOrder: Number(item.sortOrder || 0),
    status: item.status || "ACTIVE",
  };
}


export { CONTENT_FEATURES, hasPermission };

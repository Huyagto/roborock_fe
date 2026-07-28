import { formatNumber } from "@/shared/lib/formatters";
import { SECTION_OPTIONS } from "./contentConfig";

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
  return formatNumber(value);
}

export function getProductThumbnail(item = {}) {
  const images = Array.isArray(item.images) ? item.images : [];
  return images.find((image) => image.isPrimary)?.imageUrl
    || item.thumbnail
    || images[0]?.imageUrl
    || "";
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


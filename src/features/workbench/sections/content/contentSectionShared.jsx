"use client";

import { useCallback, useEffect, useState } from "react";
import { hasPermission } from "@/shared/lib/access";
import { contentApi } from "@/features/workbench/api/contentApi";
import { CONTENT_FEATURES } from "@/shared/config/contentNavigation";
import styles from "../../views/RoleWorkbenchPage.module.css";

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
  { value: "home.featured_products", page: "Trang chủ", label: "Sản phẩm nổi bật", note: "Text và CTA cho khu sản phẩm nổi bật." },
  { value: "home.brand_video", page: "Trang chủ", label: "Video thương hiệu", note: "Nội dung giới thiệu video thương hiệu." },
  { value: "introduce.hero", page: "Giới thiệu", label: "Hero giới thiệu", note: "Nội dung mở đầu trang giới thiệu." },
  { value: "introduce.story", page: "Giới thiệu", label: "Câu chuyện thương hiệu", note: "Text và media cho story section." },
  { value: "products.banner", page: "Sản phẩm", label: "Banner trang sản phẩm", note: "Nội dung banner cho trang danh mục sản phẩm." },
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
  warrantyMonths: "",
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
    warrantyMonths: item.warrantyMonths || "",
    metaTitle: item.metaTitle || "",
    metaDescription: item.metaDescription || "",
    displayStatus: item.displayStatus || "ACTIVE",
    isFeatured: Boolean(item.isFeatured),
    sortOrder: Number(item.sortOrder || 0),
  };
}

export function buildSectionForm(item = {}) {
  return {
    eyebrow: item.eyebrow || "",
    title: item.title || "",
    subtitle: item.subtitle || "",
    description: item.description || "",
    ctaLabel: item.ctaLabel || "",
    ctaHref: item.ctaHref || "",
    imageUrl: item.imageUrl || "",
    videoUrl: item.videoUrl || "",
    posterUrl: item.posterUrl || "",
    sortOrder: Number(item.sortOrder || 0),
    status: item.status || "ACTIVE",
  };
}

export function StatusPill({ status, value }) {
  return <span className={styles.posInfoChip}>{status || value || "N/A"}</span>;
}

export function PanelHeader({ kicker, title, description, actions, actionLabel, onAction }) {
  return (
    <header className={styles.panelHeader}>
      <div>
        {kicker ? <span className={styles.sectionEyebrow}>{kicker}</span> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className={styles.inlineActions}>{actions}</div> : null}
      {!actions && actionLabel && onAction ? (
        <div className={styles.inlineActions}>
          <button type="button" className={styles.secondaryActionButton} onClick={onAction}>
            {actionLabel}
          </button>
        </div>
      ) : null}
    </header>
  );
}

export function Field({
  label,
  children,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  min,
  max,
  step,
  disabled,
}) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children || (
        <input
          className={styles.input}
          type={type}
          value={value ?? ""}
          required={required}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        />
      )}
    </label>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, ...props }) {
  if (!label) {
    return <textarea className={styles.textarea} rows={rows} value={value} onChange={(event) => onChange?.(event.target.value)} {...props} />;
  }

  return (
    <Field label={label}>
      <textarea
        className={styles.textarea}
        rows={rows}
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
        {...props}
      />
    </Field>
  );
}

export function SelectField({ label, options = [], placeholder, allowEmpty, value, onChange, ...props }) {
  const control = (
    <select
      className={styles.select}
      value={value ?? ""}
      onChange={(event) => onChange?.(event.target.value)}
      {...props}
    >
      {allowEmpty || placeholder ? <option value="">{placeholder || "Chọn"}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (!label) return control;

  return <Field label={label}>{control}</Field>;
}

export function FileField({ label, helper, onChange, ...props }) {
  return (
    <Field label={label}>
      <input
        className={styles.input}
        type="file"
        onChange={(event) => onChange?.(event.target.files?.[0] || null)}
        {...props}
      />
      {helper ? <small className={styles.helper}>{helper}</small> : null}
    </Field>
  );
}

export function FilterBar({
  children,
  query,
  setQuery,
  status,
  setStatus,
  statusOptions = [],
  onRefresh,
}) {
  if (children) {
    return <div className={styles.inventoryToolbar}>{children}</div>;
  }

  return (
    <div className={styles.inventoryToolbar}>
      <label>
        Tìm kiếm
        <input
          value={query ?? ""}
          onChange={(event) => setQuery?.(event.target.value)}
          placeholder="Tìm theo tên, SKU..."
        />
      </label>
      <label>
        Trạng thái
        <select value={status ?? ""} onChange={(event) => setStatus?.(event.target.value)}>
          <option value="">Tất cả</option>
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className={styles.secondaryActionButton} onClick={() => setQuery?.("")}>
        Xóa lọc
      </button>
      <button type="button" className={styles.secondaryActionButton} onClick={() => onRefresh?.()}>
        Tải lại
      </button>
    </div>
  );
}

export function PaginationControls({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className={styles.paginationBar}>
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>Trước</button>
      <span>{page} / {totalPages}</span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>Sau</button>
    </div>
  );
}

export function ProductVariantsManager({ productId, canEdit }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ id: "", name: "", sku: "", price: "", stock: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadItems = useCallback(async () => {
    if (!productId) return;
    setError("");
    try {
      const data = await contentApi.listProductVariants(productId);
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message || "Không tải được biến thể.");
    }
  }, [productId, setError]);

  useDeferredRefresh(loadItems, [loadItems]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canEdit || !productId) return;

    setError("");
    setMessage("");

    const payload = {
      name: form.name,
      sku: form.sku,
      price: Number(form.price || 0),
      stock: Number(form.stock || 0),
    };

    try {
      if (form.id) {
        await contentApi.updateProductVariant(form.id, payload);
        setMessage("Đã cập nhật biến thể.");
      } else {
        await contentApi.createProductVariant(productId, payload);
        setMessage("Đã tạo biến thể.");
      }

      setForm({ id: "", name: "", sku: "", price: "", stock: "" });
      loadItems();
    } catch (err) {
      setError(err.message || "Không lưu được biến thể.");
    }
  }

  async function handleRemove(variantId) {
    if (!canEdit) return;
    setError("");
    setMessage("");

    try {
      await contentApi.removeProductVariant(variantId);
      setMessage("Đã xóa biến thể.");
      loadItems();
    } catch (err) {
      setError(err.message || "Không xóa được biến thể.");
    }
  }

  return (
    <section className={styles.panel}>
      <h3>Biến thể sản phẩm</h3>
      {message ? <p className={styles.successBox}>{message}</p> : null}
      {error ? <p className={styles.errorBox}>{error}</p> : null}
      <form className={styles.inlineForm} onSubmit={handleSubmit}>
        <input className={styles.input} placeholder="Tên biến thể" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
        <input className={styles.input} placeholder="SKU" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
        <input className={styles.input} placeholder="Giá" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
        <input className={styles.input} placeholder="Tồn kho" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} />
        <button type="submit" disabled={!canEdit}>{form.id ? "Cập nhật" : "Thêm"}</button>
      </form>
      <div className={styles.customerCardList}>
        {items.map((item) => (
          <article key={item.id} className={styles.customerCard}>
            <div>
              <strong>{item.name}</strong>
              <p>{item.sku} • {formatMoney(item.price)}đ • {item.stock} tồn</p>
            </div>
            <div className={styles.inlineActions}>
              <button type="button" onClick={() => setForm({
                id: item.id,
                name: item.name || "",
                sku: item.sku || "",
                price: String(item.price || ""),
                stock: String(item.stock || ""),
              })}>
                Sửa
              </button>
              <button type="button" onClick={() => handleRemove(item.id)} disabled={!canEdit}>Xóa</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ProductImagesManager({ productId, canEdit }) {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadItems = useCallback(async () => {
    if (!productId) return;
    setError("");
    try {
      const data = await contentApi.listProductImages(productId);
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message || "Không tải được hình ảnh sản phẩm.");
    }
  }, [productId]);

  useDeferredRefresh(loadItems, [loadItems]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file || !canEdit) return;

    setError("");
    setMessage("");

    try {
      await contentApi.createProductImage(productId, { file });
      setMessage("Đã thêm hình ảnh.");
      loadItems();
    } catch (err) {
      setError(err.message || "Không tải ảnh lên được.");
    }
  }

  async function handlePrimary(imageId) {
    if (!canEdit) return;
    setError("");
    setMessage("");

    try {
      await contentApi.setPrimaryProductImage(imageId);
      setMessage("Đã đặt ảnh đại diện.");
      loadItems();
    } catch (err) {
      setError(err.message || "Không cập nhật được ảnh đại diện.");
    }
  }

  async function handleRemove(imageId) {
    if (!canEdit) return;
    setError("");
    setMessage("");

    try {
      await contentApi.removeProductImage(imageId);
      setMessage("Đã xóa hình ảnh.");
      loadItems();
    } catch (err) {
      setError(err.message || "Không xóa được hình ảnh.");
    }
  }

  return (
    <section className={styles.panel}>
      <h3>Hình ảnh sản phẩm</h3>
      {message ? <p className={styles.successBox}>{message}</p> : null}
      {error ? <p className={styles.errorBox}>{error}</p> : null}
      <input className={styles.input} type="file" accept="image/*" onChange={handleUpload} disabled={!canEdit} />
      <div className={styles.customerCardList}>
        {items.map((item) => (
          <article key={item.id} className={styles.customerCard}>
            <div>
              <strong>{item.alt || item.url || "Hình ảnh sản phẩm"}</strong>
              <p>{item.isPrimary ? "Ảnh đại diện" : "Ảnh phụ"}</p>
            </div>
            <div className={styles.inlineActions}>
              <button type="button" onClick={() => handlePrimary(item.id)} disabled={!canEdit || item.isPrimary}>Đặt chính</button>
              <button type="button" onClick={() => handleRemove(item.id)} disabled={!canEdit}>Xóa</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export {
  CONTENT_FEATURES,
  contentApi,
  hasPermission,
  styles,
};


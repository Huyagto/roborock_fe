"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import { useAuth } from "@/components/login/AuthContext";
import { hasAnyPermission, hasPermission } from "@/shared/lib/access";
import { contentManagementApi } from "../../api/contentManagementApi";
import { CONTENT_MANAGEMENT_FEATURES } from "../../config/contentManagementNavigation";
import SideNav from "../../layout/SideNav";
import TopNav from "../../layout/TopNav";
import styles from "./OverviewPage.module.css";

const CONTENT_MANAGEMENT_ENTRY_PERMISSIONS = [
  "product.read",
  "category.read",
  "banner.read",
  "video.read",
  "page_section.read",
];

const PRODUCT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "OUT_OF_STOCK"];
const CATEGORY_STATUS_OPTIONS = ["PUBLISHED", "DRAFT", "ARCHIVED"];
const CONTENT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE"];
const CMS_TABLE_PAGE_SIZE = 6;

const PAGE_OPTIONS = [
  { value: "home", label: "Trang chủ" },
  { value: "product", label: "Trang sản phẩm" },
  { value: "introduce", label: "Trang giới thiệu" },
  { value: "promotion", label: "Trang khuyến mãi" },
  { value: "store", label: "Trang cửa hàng" },
];

const CUSTOMER_PREVIEW_OPTIONS = [
  { value: "home", label: "Trang chủ", path: "/" },
  { value: "introduce", label: "Giới thiệu", path: "/introduce" },
  { value: "product", label: "Sản phẩm", path: "/products" },
  { value: "store", label: "Cửa hàng", path: "/store" },
];

const VIDEO_SECTION_OPTIONS = [
  { value: "home.hero", label: "Hero trang chủ" },
  { value: "home.brand_video", label: "Video thương hiệu trang chủ" },
  { value: "hero", label: "Hero chung" },
  { value: "product-intro", label: "Giới thiệu sản phẩm" },
  { value: "brand-story", label: "Câu chuyện thương hiệu" },
];

const SECTION_OPTIONS = [
  { value: "home.hero", page: "Trang chủ", label: "Hero đầu trang", note: "Tiêu đề, CTA và media hero." },
  { value: "home.featured_products", page: "Trang chủ", label: "Sản phẩm nổi bật", note: "Text và CTA cho khu sản phẩm nổi bật." },
  { value: "home.brand_video", page: "Trang chủ", label: "Video thương hiệu", note: "Nội dung giới thiệu video thương hiệu." },
  { value: "introduce.hero", page: "Giới thiệu", label: "Hero giới thiệu", note: "Nội dung mở đầu trang giới thiệu." },
  { value: "introduce.story", page: "Giới thiệu", label: "Câu chuyện thương hiệu", note: "Text và media cho story section." },
  { value: "products.banner", page: "Sản phẩm", label: "Banner trang sản phẩm", note: "Nội dung banner cho trang danh mục sản phẩm." },
];

const PRODUCT_EMPTY = {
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

const CATEGORY_EMPTY = {
  name: "",
  description: "",
  heroAlt: "",
  parentId: "",
  sortOrder: 0,
  status: "PUBLISHED",
  image: null,
  heroImage: null,
};

const BANNER_EMPTY = {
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

const VIDEO_EMPTY = {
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

const SECTION_EMPTY = {
  title: "",
  subtitle: "",
  description: "",
  ctaLabel: "",
  ctaHref: "",
  imageUrl: "",
  videoUrl: "",
  posterUrl: "",
  sortOrder: 0,
  status: "ACTIVE",
};

function hasFeatureAccess(user, item) {
  if (item.permissions?.length) return item.permissions.some((permission) => hasPermission(user, permission));
  if (!item.permission) return true;
  return hasPermission(user, item.permission);
}

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

function normalizeItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function formatMoney(value) {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  if (Number.isNaN(number)) return String(value);
  return `${new Intl.NumberFormat("vi-VN").format(number)} d`;
}

function toDateInput(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function inferPageFromSection(sectionKey) {
  if (String(sectionKey).includes(".")) return String(sectionKey).split(".")[0];
  if (sectionKey === "product-intro") return "product";
  if (sectionKey === "brand-story") return "introduce";
  return "home";
}

function mapSectionMeta(sectionKey) {
  return SECTION_OPTIONS.find((item) => item.value === sectionKey) || {
    value: sectionKey,
    page: inferPageFromSection(sectionKey),
    label: sectionKey,
    note: "Nội dung hiển thị cho website.",
  };
}

function previewPathFromPageKey(pageKey) {
  return CUSTOMER_PREVIEW_OPTIONS.find((item) => item.value === pageKey)?.path || "/";
}

function formatFeatureLines(features) {
  if (!features) return "";
  if (Array.isArray(features)) {
    return features
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const label = item.label || item.name || item.key || "";
          const value = item.value || item.content || "";
          return [label, value].filter(Boolean).join(": ");
        }
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (typeof features === "object") {
    return Object.entries(features).map(([key, value]) => `${key}: ${value}`).join("\n");
  }
  return String(features || "");
}

function parseFeatureLines(value) {
  const lines = String(value || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return lines.length ? lines : undefined;
}

function formatSpecificationLines(specifications) {
  if (!specifications) return "";
  if (Array.isArray(specifications)) {
    return specifications
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const label = item.label || item.name || item.key || "";
          const value = item.value || item.content || "";
          return [label, value].filter(Boolean).join(": ");
        }
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (typeof specifications === "object") {
    return Object.entries(specifications).map(([key, value]) => `${key}: ${value}`).join("\n");
  }
  return String(specifications || "");
}

function parseSpecificationLines(value) {
  const lines = String(value || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!lines.length) return undefined;
  return lines.map((line) => {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) return line;
    return {
      label: line.slice(0, separatorIndex).trim(),
      value: line.slice(separatorIndex + 1).trim(),
    };
  });
}

export default function OverviewPage({ embedded = false, initialSection = "overview" }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState(initialSection);
  const [previewConfig, setPreviewConfig] = useState({ visible: false, path: "/" });
  const [previewVersion, setPreviewVersion] = useState(0);
  const [realtimeTick, setRealtimeTick] = useState(0);

  const visibleNavItems = CONTENT_MANAGEMENT_FEATURES.filter((item) => hasFeatureAccess(user, item));
  const effectiveActiveSection = visibleNavItems.some((item) => item.key === activeSection)
    ? activeSection
    : visibleNavItems[0]?.key || "overview";

  const titleMap = {
    overview: "CMS nội dung website",
    products: "Sản phẩm",
    categories: "Danh mục",
    media: "Media website",
    sections: "Nội dung trang",
  };

  useEffect(() => {
    const targetPath = getDashboardPathForUser(user, "/");
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user]);

  useEffect(() => {
    function handleRealtime(event) {
      const eventType = event?.detail?.type || "";
      if (
        eventType.startsWith("product.")
        || eventType.startsWith("category.")
        || eventType.startsWith("content.")
        || eventType === "permission.changed"
        || eventType === "role.changed"
      ) {
        setRealtimeTick((current) => current + 1);
      }
    }

    window.addEventListener("robo:realtime", handleRealtime);
    return () => window.removeEventListener("robo:realtime", handleRealtime);
  }, []);

  const handlePreviewChange = useCallback((path = "/", visible = true) => {
    setPreviewConfig({ path, visible });
  }, []);

  if (!user) return null;

  if (!hasAnyPermission(user, CONTENT_MANAGEMENT_ENTRY_PERMISSIONS)) {
    return <AccessDenied user={user} onLogout={logout} />;
  }

  const workspace = (
    <div className={`${styles.workspaceGrid} ${previewConfig.visible ? "" : styles.workspaceGridSingle}`}>
      <div className={styles.workspaceMain}>
        {effectiveActiveSection === "overview" && <OverviewHome setActiveSection={setActiveSection} user={user} />}
        {effectiveActiveSection === "products" && hasPermission(user, "product.read") && <ProductsPanelV2 key={`products-${realtimeTick}`} user={user} onPreviewChange={handlePreviewChange} refreshToken={realtimeTick} />}
        {effectiveActiveSection === "categories" && hasPermission(user, "category.read") && <CategoriesPanel key={`categories-${realtimeTick}`} user={user} onPreviewChange={handlePreviewChange} refreshToken={realtimeTick} />}
        {effectiveActiveSection === "media" && <MediaPanel key={`media-${realtimeTick}`} user={user} onPreviewChange={handlePreviewChange} refreshToken={realtimeTick} />}
        {effectiveActiveSection === "sections" && hasPermission(user, "page_section.read") && <SectionsPanel key={`sections-${realtimeTick}`} user={user} onPreviewChange={handlePreviewChange} refreshToken={realtimeTick} />}
      </div>

      {previewConfig.visible && (
        <CustomerPreviewPane
          previewPath={previewConfig.path}
          previewVersion={previewVersion}
          onRefresh={() => setPreviewVersion((current) => current + 1)}
          onSelectPath={(path) => handlePreviewChange(path, true)}
        />
      )}
    </div>
  );

  if (embedded) {
    return workspace;
  }

  return (
    <div className={styles.dashboardLayout}>
      <SideNav activeLabel={effectiveActiveSection} onSelect={setActiveSection} onLogout={logout} user={user} />

      <div className={styles.mainArea}>
        <TopNav title={titleMap[effectiveActiveSection] || "CMS nội dung website"} />
        <main className={styles.dashboardCanvas}>{workspace}</main>
      </div>
    </div>
  );
}

function AccessDenied({ user, onLogout }) {
  return (
    <main className={styles.accessScreen}>
      <section className={styles.accessCard}>
        <span className={styles.kicker}>Access denied</span>
        <h1>Không có quyền quản lý nội dung</h1>
        <p>
          Tài khoản {user.email || user.fullName || "hiện tại"} đang không có quyền Product Manager cho CMS này.
        </p>
        <button type="button" onClick={onLogout}>Đăng xuất</button>
      </section>
    </main>
  );
}

function OverviewHome({ setActiveSection, user }) {
  const cards = [
    { key: "products", label: "Sản phẩm", text: "Quản lý tên, mô tả, giá, trạng thái và bộ ảnh sản phẩm.", show: hasPermission(user, "product.read") },
    { key: "categories", label: "Danh mục", text: "Cập nhật hình hero, thứ tự và thông tin collection hiển thị.", show: hasPermission(user, "category.read") },
    { key: "media", label: "Media website", text: "Gộp banner và video website trong một nơi duy nhất.", show: hasPermission(user, "banner.read") || hasPermission(user, "video.read") },
    { key: "sections", label: "Nội dung trang", text: "Sửa text, CTA và media cho các section có sẵn.", show: hasPermission(user, "page_section.read") },
  ];

  return (
    <section className={styles.overview}>
      <div className={styles.heroPanel}>
        <div>
          <span className={styles.kicker}>Content operations</span>
          <h2>CMS dành cho Product Manager, không phải màn hình developer</h2>
          <p>
            Bạn chỉ sửa nội dung hiển thị trên website client. Layout, route, quyền hệ thống, đơn hàng và thanh toán
            vẫn nằm ngoài module này.
          </p>
        </div>
        <div className={styles.heroStats}>
          <StatTile label="Phân hệ mở" value={cards.filter((item) => item.show).length} />
          <StatTile label="Scope" value="Client CMS" />
          <StatTile label="Role" value={user?.role || "PM"} />
        </div>
      </div>

      <div className={styles.summaryGrid}>
        {cards
          .filter((item) => item.show)
          .map((item) => (
            <button key={item.key} type="button" className={styles.summaryCard} onClick={() => setActiveSection(item.key)}>
              <span>{item.label}</span>
              <p>{item.text}</p>
            </button>
          ))}
      </div>
    </section>
  );
}

function StatTile({ label, value }) {
  return (
    <div className={styles.statTile}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ProductsPanel({ user, onPreviewChange, refreshToken }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [includeDeleted, setIncludeDeleted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(PRODUCT_EMPTY);
  const [page, setPage] = useState(1);

  const canCreate = hasPermission(user, "product.create");
  const canUpdate = hasPermission(user, "product.update");
  const canDelete = hasPermission(user, "product.delete");
  const totalPages = Math.max(1, Math.ceil(items.length / CMS_TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = useMemo(() => {
    const start = (safePage - 1) * CMS_TABLE_PAGE_SIZE;
    return items.slice(start, start + CMS_TABLE_PAGE_SIZE);
  }, [items, safePage]);

  useEffect(() => {
    onPreviewChange("/products", false);
  }, [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsData, categoriesData] = await Promise.all([
        contentManagementApi.list("products", { limit: 100, search: query, status, includeDeleted }),
        contentManagementApi.list("categories", { limit: 100 }),
      ]);
      setItems(normalizeItems(productsData));
      setCategories(normalizeItems(categoriesData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [includeDeleted, query, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    setSelected(null);
    setForm(PRODUCT_EMPTY);
    setMessage("");
    setError("");
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setSelected(item);
    setForm({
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
      sortOrder: item.sortOrder || 0,
    });
    setMessage("");
    setError("");
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelected(null);
    setForm(PRODUCT_EMPTY);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!selected?.id && !canCreate) return;
    if (selected?.id && !canUpdate) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        name: form.name,
        slug: selected?.slug || slugify(form.name),
        sku: form.sku || undefined,
        brand: form.brand || undefined,
        badge: form.badge || undefined,
        shortDescription: form.shortDescription || undefined,
        description: form.description || undefined,
        features: parseFeatureLines(form.featuresText),
        specifications: parseSpecificationLines(form.specificationsText),
        categoryId: Number(form.categoryId),
        priceOnline: Number(form.priceOnline || 0),
        pricePos: form.pricePos === "" ? undefined : Number(form.pricePos),
        warrantyMonths: form.warrantyMonths === "" ? undefined : Number(form.warrantyMonths),
        metaTitle: form.metaTitle || undefined,
        metaDescription: form.metaDescription || undefined,
        displayStatus: form.displayStatus,
        isFeatured: Boolean(form.isFeatured),
        sortOrder: Number(form.sortOrder || 0),
      };

      if (selected?.id) {
        await contentManagementApi.update("products", selected.id, payload);
        setMessage("Đã lưu thay đổi sản phẩm.");
      } else {
        await contentManagementApi.create("products", payload);
        setMessage("Đã tạo sản phẩm mới.");
      }

      closeDrawer();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (item) => {
    if (!canDelete || !window.confirm(`Ẩn sản phẩm ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.remove("products", item.id);
      setMessage("Đã cập nhật trạng thái sản phẩm.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const restore = async (item) => {
    if (!canUpdate || !window.confirm(`Khôi phục sản phẩm ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.restoreProduct(item.id);
      setMessage("Đã khôi phục sản phẩm để tiếp tục kinh doanh.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Sản phẩm client"
        title="Danh sách sản phẩm"
        description="Sửa nội dung sản phẩm trong một drawer lớn, gồm cả thông tin hiển thị và bộ ảnh."
        actionLabel={canCreate ? "Tạo sản phẩm" : ""}
        onAction={openCreate}
      />

      <FilterBar
        query={query}
        setQuery={(value) => {
          setQuery(value);
          setPage(1);
        }}
        status={status}
        setStatus={(value) => {
          setStatus(value);
          setPage(1);
        }}
        statusOptions={PRODUCT_STATUS_OPTIONS}
        onRefresh={load}
      />
      <div className={styles.filterBar}>
        <label className={styles.checkField}>
          <input type="checkbox" checked={includeDeleted} onChange={(event) => setIncludeDeleted(event.target.checked)} />
          Hiển thị cả sản phẩm đã ngừng kinh doanh
        </label>
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>SKU / Brand</th>
              <th>Sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá online</th>
              <th>Hiển thị</th>
              <th>Nổi bật</th>
              <th>Thứ tự</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className={styles.nameCell}>
                    {item.thumbnail ? <img className={styles.thumb} src={item.thumbnail} alt={item.name} /> : <div className={styles.thumbPlaceholder}>No image</div>}
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.shortDescription || item.slug}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className={styles.nameCell}>
                    <div>
                      <strong>{item.sku || "-"}</strong>
                      <span>{item.brand || "Chua gan thuong hieu"}</span>
                    </div>
                  </div>
                </td>
                <td>{item.category?.name || "-"}</td>
                <td>{formatMoney(item.priceOnline)}</td>
                <td><StatusPill value={item.deletedAt ? "DISCONTINUED" : item.displayStatus} /></td>
                <td>{item.isFeatured ? "Có" : "Không"}</td>
                <td>{item.sortOrder || 0}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>Sửa</button>}
                    {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>Ẩn</button>}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className={styles.emptyRow}>{loading ? "Đang tải dữ liệu..." : "Chưa có sản phẩm."}</td>
              </tr>
            )}
          </tbody>
        </table>
        <PaginationControls
          page={safePage}
          totalPages={totalPages}
          totalItems={items.length}
          pageSize={CMS_TABLE_PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {isDrawerOpen && (
        <div className={styles.drawerOverlay} role="presentation" onClick={closeDrawer}>
          <aside className={styles.drawer} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.kicker}>{selected ? "Chỉnh sửa sản phẩm" : "Sản phẩm mới"}</span>
                <h3>{selected?.name || "Thông tin sản phẩm"}</h3>
                <p>Chỉ hiện các field Product Manager cần thao tác cho website client.</p>
              </div>
              <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
            </div>

            <form className={styles.drawerBody} onSubmit={save}>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Thông tin cơ bản</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Tên sản phẩm" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
                  <SelectField
                    label="Danh mục"
                    value={form.categoryId}
                    required
                    options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
                    placeholder="Chon danh muc"
                    onChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
                  />
                  <TextAreaField
                    label="Mô tả ngắn"
                    value={form.shortDescription}
                    onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))}
                    rows={3}
                  />
                  <TextAreaField
                    label="Mô tả chi tiết"
                    value={form.description}
                    onChange={(value) => setForm((current) => ({ ...current, description: value }))}
                    rows={7}
                  />
                </div>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Giá bán và hiển thị</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Giá online" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Giá POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField
                    label="Trạng thái hiển thị"
                    value={form.displayStatus}
                    options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                    onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))}
                  />
                  <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
                </div>
                <label className={styles.checkField}>
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))}
                  />
                  Đánh dấu sản phẩm nổi bật
                </label>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Bộ ảnh sản phẩm</h4>
                  <span>{selected?.id ? "Có thể đổi ảnh chính và upload gallery ngay tại đây." : "Lưu sản phẩm trước để thêm ảnh."}</span>
                </div>
                {selected?.id ? (
                  <ProductImagesManager
                    productId={selected.id}
                    canCreate={hasPermission(user, "product_image.create")}
                    canUpdate={hasPermission(user, "product_image.update")}
                    canDelete={hasPermission(user, "product_image.delete")}
                  />
                ) : (
                  <div className={styles.placeholderBox}>Thông tin ảnh sẽ hiện sau khi sản phẩm được tạo.</div>
                )}
              </section>

              <div className={styles.stickyActions}>
                <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
                <button type="submit" className={styles.primaryButton} disabled={loading}>
                  {selected ? "Lưu thay đổi" : "Tạo sản phẩm"}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

function ProductsPanelV2({ user, onPreviewChange, refreshToken }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [includeDeleted, setIncludeDeleted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(PRODUCT_EMPTY);
  const [page, setPage] = useState(1);

  const canCreate = hasPermission(user, "product.create");
  const canUpdate = hasPermission(user, "product.update");
  const canDelete = hasPermission(user, "product.delete");
  const totalPages = Math.max(1, Math.ceil(items.length / CMS_TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = useMemo(() => {
    const start = (safePage - 1) * CMS_TABLE_PAGE_SIZE;
    return items.slice(start, start + CMS_TABLE_PAGE_SIZE);
  }, [items, safePage]);

  useEffect(() => {
    onPreviewChange("/products", false);
  }, [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsData, categoriesData] = await Promise.all([
        contentManagementApi.list("products", { limit: 100, search: query, status, includeDeleted }),
        contentManagementApi.list("categories", { limit: 100 }),
      ]);
      setItems(normalizeItems(productsData));
      setCategories(normalizeItems(categoriesData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [includeDeleted, query, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, refreshToken]);

  const openCreate = () => {
    setSelected(null);
    setForm(PRODUCT_EMPTY);
    setMessage("");
    setError("");
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setSelected(item);
    setForm({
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
      sortOrder: item.sortOrder || 0,
    });
    setMessage("");
    setError("");
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelected(null);
    setForm(PRODUCT_EMPTY);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!selected?.id && !canCreate) return;
    if (selected?.id && !canUpdate) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        name: form.name,
        slug: selected?.slug || slugify(form.name),
        sku: form.sku || undefined,
        brand: form.brand || undefined,
        badge: form.badge || undefined,
        shortDescription: form.shortDescription || undefined,
        description: form.description || undefined,
        features: parseFeatureLines(form.featuresText),
        specifications: parseSpecificationLines(form.specificationsText),
        categoryId: Number(form.categoryId),
        priceOnline: Number(form.priceOnline || 0),
        pricePos: form.pricePos === "" ? undefined : Number(form.pricePos),
        warrantyMonths: form.warrantyMonths === "" ? undefined : Number(form.warrantyMonths),
        metaTitle: form.metaTitle || undefined,
        metaDescription: form.metaDescription || undefined,
        displayStatus: form.displayStatus,
        isFeatured: Boolean(form.isFeatured),
        sortOrder: Number(form.sortOrder || 0),
      };

      if (selected?.id) {
        await contentManagementApi.update("products", selected.id, payload);
        setMessage("Da luu thay doi san pham.");
      } else {
        await contentManagementApi.create("products", payload);
        setMessage("Da tao san pham moi.");
      }

      closeDrawer();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (item) => {
    if (!canDelete || !window.confirm(`Ngung kinh doanh san pham ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.remove("products", item.id);
      setMessage("Da cap nhat trang thai san pham.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const restore = async (item) => {
    if (!canUpdate || !window.confirm(`Khoi phuc san pham ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.restoreProduct(item.id);
      setMessage("Da khoi phuc san pham.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Product workspace"
        title="Danh sach san pham"
        description="Quan ly san pham, gia, khuyen mai, thuong hieu, thong so, thuoc tinh, SKU va bien the trong cung mot workbench."
        actionLabel={canCreate ? "Tao san pham" : ""}
        onAction={openCreate}
      />

      <FilterBar
        query={query}
        setQuery={(value) => {
          setQuery(value);
          setPage(1);
        }}
        status={status}
        setStatus={(value) => {
          setStatus(value);
          setPage(1);
        }}
        statusOptions={PRODUCT_STATUS_OPTIONS}
        onRefresh={load}
      />
      <div className={styles.filterBar}>
        <label className={styles.checkField}>
          <input type="checkbox" checked={includeDeleted} onChange={(event) => setIncludeDeleted(event.target.checked)} />
          Hien thi ca san pham da ngung kinh doanh
        </label>
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>San pham</th>
              <th>SKU / Brand</th>
              <th>Danh muc</th>
              <th>Gia online</th>
              <th>Hien thi</th>
              <th>Noi bat</th>
              <th>Thu tu</th>
              <th>Thao tac</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className={styles.nameCell}>
                    {item.thumbnail ? <img className={styles.thumb} src={item.thumbnail} alt={item.name} /> : <div className={styles.thumbPlaceholder}>No image</div>}
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.shortDescription || item.slug}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className={styles.nameCell}>
                    <div>
                      <strong>{item.sku || "-"}</strong>
                      <span>{item.brand || "Chua gan thuong hieu"}</span>
                    </div>
                  </div>
                </td>
                <td>{item.category?.name || "-"}</td>
                <td>{formatMoney(item.priceOnline)}</td>
                <td><StatusPill value={item.deletedAt ? "DISCONTINUED" : item.displayStatus} /></td>
                <td>{item.isFeatured ? "Co" : "Khong"}</td>
                <td>{item.sortOrder || 0}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>{item.deletedAt ? "Xem" : "Sua"}</button>}
                    {item.deletedAt
                      ? (canUpdate && <button type="button" onClick={() => restore(item)}>Khoi phuc</button>)
                      : (canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>Ngung ban</button>)}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={8} className={styles.emptyRow}>{loading ? "Dang tai du lieu..." : "Chua co san pham."}</td>
              </tr>
            )}
          </tbody>
        </table>
        <PaginationControls
          page={safePage}
          totalPages={totalPages}
          totalItems={items.length}
          pageSize={CMS_TABLE_PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {isDrawerOpen && (
        <div className={styles.drawerOverlay} role="presentation" onClick={closeDrawer}>
          <aside className={styles.drawer} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.kicker}>{selected ? "Chinh sua san pham" : "San pham moi"}</span>
                <h3>{selected?.name || "Thong tin san pham"}</h3>
                <p>Bo form nay bao phu thong tin, gia, thuoc tinh, thong so ky thuat, thuong hieu, bo anh va SKU bien the.</p>
              </div>
              <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Huy</button>
            </div>

            <form className={styles.drawerBody} onSubmit={save}>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Thong tin co ban</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Ten san pham" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
                  <Field label="SKU chinh" value={form.sku} onChange={(value) => setForm((current) => ({ ...current, sku: value }))} />
                  <Field label="Thuong hieu" value={form.brand} onChange={(value) => setForm((current) => ({ ...current, brand: value }))} />
                  <Field label="Badge / nhan KM" value={form.badge} onChange={(value) => setForm((current) => ({ ...current, badge: value }))} />
                  <SelectField
                    label="Danh muc"
                    value={form.categoryId}
                    required
                    options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
                    placeholder="Chon danh muc"
                    onChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
                  />
                  <Field label="Bao hanh (thang)" type="number" value={form.warrantyMonths} onChange={(value) => setForm((current) => ({ ...current, warrantyMonths: value }))} />
                  <TextAreaField label="Mo ta ngan" value={form.shortDescription} onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))} rows={3} />
                  <TextAreaField label="Mo ta chi tiet" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} rows={7} />
                </div>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Gia va hien thi</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Gia online / khuyen mai" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Gia POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField
                    label="Trang thai hien thi"
                    value={form.displayStatus}
                    options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                    onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))}
                  />
                  <Field label="Thu tu hien thi" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
                  <Field label="Meta title" value={form.metaTitle} onChange={(value) => setForm((current) => ({ ...current, metaTitle: value }))} />
                  <TextAreaField label="Meta description" value={form.metaDescription} onChange={(value) => setForm((current) => ({ ...current, metaDescription: value }))} rows={3} />
                </div>
                <label className={styles.checkField}>
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))}
                  />
                  Danh dau san pham noi bat
                </label>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Thuoc tinh va thong so</h4>
                  <span>Thuoc tinh moi dong mot gia tri. Thong so nen theo format Ten: Gia tri.</span>
                </div>
                <div className={styles.formGrid}>
                  <TextAreaField label="Thuoc tinh san pham" value={form.featuresText} onChange={(value) => setForm((current) => ({ ...current, featuresText: value }))} rows={6} />
                  <TextAreaField label="Thong so ky thuat" value={form.specificationsText} onChange={(value) => setForm((current) => ({ ...current, specificationsText: value }))} rows={6} />
                </div>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>SKU / bien the</h4>
                  <span>{selected?.id ? "Quan ly mau sac, SKU, gia va trang thai cua tung bien the." : "Luu san pham truoc de them bien the."}</span>
                </div>
                {selected?.id ? <ProductVariantsManager productId={selected.id} canUpdate={canUpdate} /> : <div className={styles.placeholderBox}>Bien the se kha dung sau khi san pham duoc tao.</div>}
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Bo anh san pham</h4>
                  <span>{selected?.id ? "Upload, xoa, sap xep va doi anh chinh tai day." : "Luu san pham truoc de them anh."}</span>
                </div>
                {selected?.id ? (
                  <ProductImagesManager
                    productId={selected.id}
                    canCreate={hasPermission(user, "product_image.create")}
                    canUpdate={hasPermission(user, "product_image.update")}
                    canDelete={hasPermission(user, "product_image.delete")}
                  />
                ) : (
                  <div className={styles.placeholderBox}>Thong tin anh se hien sau khi san pham duoc tao.</div>
                )}
              </section>

              <div className={styles.stickyActions}>
                <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Huy</button>
                <button type="submit" className={styles.primaryButton} disabled={loading || Boolean(selected?.deletedAt)}>
                  {selected ? "Luu thay doi" : "Tao san pham"}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

function CategoriesPanel({ user, onPreviewChange, refreshToken }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(CATEGORY_EMPTY);
  const [mode, setMode] = useState("list");

  const canCreate = hasPermission(user, "category.create");
  const canUpdate = hasPermission(user, "category.update");
  const canDelete = hasPermission(user, "category.delete");

  useEffect(() => {
    onPreviewChange("/products", false);
  }, [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await contentManagementApi.list("categories", { limit: 100 });
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const edit = (item) => {
    setSelected(item);
    setForm({
      name: item.name || "",
      description: item.description || "",
      heroAlt: item.heroAlt || "",
      parentId: item.parentId ? String(item.parentId) : "",
      sortOrder: item.sortOrder || 0,
      status: item.status || "PUBLISHED",
      image: null,
      heroImage: null,
    });
    setMode("edit");
  };

  const openCreate = () => {
    setSelected(null);
    setForm(CATEGORY_EMPTY);
    setMode("create");
  };

  const backToList = () => {
    setSelected(null);
    setForm(CATEGORY_EMPTY);
    setMode("list");
  };

  const save = async (event) => {
    event.preventDefault();
    if (!selected?.id && !canCreate) return;
    if (selected?.id && !canUpdate) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const body = new FormData();
      body.append("name", form.name);
      body.append("slug", selected?.slug || slugify(form.name));
      if (form.description) body.append("description", form.description);
      if (form.heroAlt) body.append("heroAlt", form.heroAlt);
      if (form.parentId) body.append("parentId", form.parentId);
      body.append("sortOrder", String(form.sortOrder || 0));
      body.append("status", form.status);
      if (form.image) body.append("image", form.image);
      if (form.heroImage) body.append("heroImage", form.heroImage);

      if (selected?.id) {
        await contentManagementApi.updateWithMedia("categories", selected.id, body);
        setMessage("Đã lưu danh mục.");
      } else {
        await contentManagementApi.createWithMedia("categories", body);
        setMessage("Đã tạo danh mục mới.");
      }

      backToList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (item) => {
    if (!canDelete || !window.confirm(`Ẩn danh mục ${item.name}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("categories", item.id);
      setMessage("Đã cập nhật danh mục.");
      if (selected?.id === item.id) backToList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Danh mục client"
        title={mode === "list" ? "Hình hero và collection" : `Danh mục / ${mode === "create" ? "Tạo mới" : "Chỉnh sửa"}`}
        description={mode === "list"
          ? "Cập nhật hình đại diện, hình hero và thứ tự danh mục mà không cần mở field kỹ thuật."
          : "Form chỉnh sửa được tách riêng khỏi danh sách để Product Manager thao tác dễ hơn."}
        actionLabel={mode === "list" ? (canCreate ? "Tạo danh mục" : "") : "Quay lại"}
        onAction={mode === "list" ? openCreate : backToList}
      />

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      {mode === "list" ? (
        <div className={styles.cardGrid}>
          {items.map((item) => (
            <article key={item.id} className={styles.categoryCard}>
              <div className={styles.categoryMedia}>
                {item.heroImageUrl || item.imageUrl ? (
                  <img src={item.heroImageUrl || item.imageUrl} alt={item.name} />
                ) : (
                  <div className={styles.thumbPlaceholder}>No image</div>
                )}
              </div>
              <div className={styles.categoryBody}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.description || "Chưa có mô tả cho danh mục này."}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thứ tự {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdate && <button type="button" onClick={() => edit(item)}>Sửa</button>}
                  {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>Ẩn</button>}
                </div>
              </div>
            </article>
          ))}
          {!items.length && <div className={styles.placeholderBox}>{loading ? "Đang tải danh mục..." : "Chưa có danh mục."}</div>}
        </div>
      ) : canCreate || canUpdate ? (
        <form className={styles.detailEditor} onSubmit={save}>
            <div className={styles.sectionTitleRow}>
              <h4>{selected ? selected.name : "Danh mục mới"}</h4>
              <span>{selected ? "Cập nhật collection hiển thị trên website client." : "Tạo collection mới cho website client."}</span>
            </div>
            <Field label="Ten danh muc" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
            <TextAreaField label="Mô tả" value={form.description} rows={4} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
            <Field label="Alt hình hero" value={form.heroAlt} onChange={(value) => setForm((current) => ({ ...current, heroAlt: value }))} />
            <SelectField
              label="Danh mục cha"
              value={form.parentId}
              options={items.filter((item) => item.id !== selected?.id).map((item) => ({ value: String(item.id), label: item.name }))}
              placeholder="Không có"
              allowEmpty
              onChange={(value) => setForm((current) => ({ ...current, parentId: value }))}
            />
            <div className={styles.formGrid}>
              <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
              <SelectField
                label="Trạng thái"
                value={form.status}
                options={CATEGORY_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
              />
            </div>
            <FileField label="Ảnh danh mục" onChange={(file) => setForm((current) => ({ ...current, image: file }))} />
            <FileField label="Ảnh hero" onChange={(file) => setForm((current) => ({ ...current, heroImage: file }))} />
            <div className={styles.formActions}>
              <button type="button" className={styles.ghostButton} onClick={backToList}>Hủy</button>
              <button type="submit" className={styles.primaryButton} disabled={loading}>
                {selected ? "Lưu danh mục" : "Tạo danh mục"}
              </button>
            </div>
        </form>
      ) : null}
    </section>
  );
}

function MediaPanel({ user, onPreviewChange, refreshToken }) {
  const [tab, setTab] = useState("banners");
  const [mode, setMode] = useState("list");
  const [banners, setBanners] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [bannerForm, setBannerForm] = useState(BANNER_EMPTY);
  const [videoForm, setVideoForm] = useState(VIDEO_EMPTY);

  const canReadBanner = hasPermission(user, "banner.read");
  const canCreateBanner = hasPermission(user, "banner.create");
  const canUpdateBanner = hasPermission(user, "banner.update");
  const canDeleteBanner = hasPermission(user, "banner.delete");

  const canReadVideo = hasPermission(user, "video.read");
  const canCreateVideo = hasPermission(user, "video.create");
  const canUpdateVideo = hasPermission(user, "video.update");
  const canDeleteVideo = hasPermission(user, "video.delete");
  const activeTab = canReadBanner ? tab : "videos";

  useEffect(() => {
    if (mode === "list") {
      onPreviewChange("/", false);
      return;
    }

    if (activeTab === "banners") {
      onPreviewChange(previewPathFromPageKey(selectedBanner?.pageKey || bannerForm.pageKey || "home"), true);
      return;
    }

    onPreviewChange(
      previewPathFromPageKey(inferPageFromSection(selectedVideo?.sectionKey || videoForm.sectionKey || "home.hero")),
      true
    );
  }, [activeTab, bannerForm.pageKey, mode, onPreviewChange, selectedBanner?.pageKey, selectedVideo?.sectionKey, videoForm.sectionKey]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const requests = [];
      if (canReadBanner) requests.push(contentManagementApi.list("banners", { limit: 100 }));
      else requests.push(Promise.resolve({ items: [] }));
      if (canReadVideo) requests.push(contentManagementApi.list("videos", { limit: 100, page: 1 }));
      else requests.push(Promise.resolve({ items: [] }));
      const [bannerData, videoData] = await Promise.all(requests);
      setBanners(normalizeItems(bannerData));
      setVideos(normalizeItems(videoData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [canReadBanner, canReadVideo]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const backToMediaList = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setBannerForm(BANNER_EMPTY);
    setVideoForm(VIDEO_EMPTY);
    setMode("list");
  };

  const openCreateBanner = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setBannerForm(BANNER_EMPTY);
    setTab("banners");
    setMode("create");
  };

  const openCreateVideo = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setVideoForm(VIDEO_EMPTY);
    setTab("videos");
    setMode("create");
  };

  const saveBanner = async (event) => {
    event.preventDefault();
    if (!selectedBanner?.id && !canCreateBanner) return;
    if (selectedBanner?.id && !canUpdateBanner) return;

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("pageKey", bannerForm.pageKey);
      if (bannerForm.title) body.append("title", bannerForm.title);
      if (bannerForm.subtitle) body.append("subtitle", bannerForm.subtitle);
      if (bannerForm.ctaText) body.append("ctaText", bannerForm.ctaText);
      if (bannerForm.ctaLink) body.append("ctaLink", bannerForm.ctaLink);
      if (bannerForm.alt) body.append("alt", bannerForm.alt);
      if (bannerForm.desktopImage) body.append("desktopImage", bannerForm.desktopImage);
      if (bannerForm.mobileImage) body.append("mobileImage", bannerForm.mobileImage);
      if (bannerForm.startAt) body.append("startAt", bannerForm.startAt);
      if (bannerForm.endAt) body.append("endAt", bannerForm.endAt);
      body.append("sortOrder", String(bannerForm.sortOrder || 0));
      body.append("status", bannerForm.status);

      if (selectedBanner?.id) {
        await contentManagementApi.updateWithMedia("banners", selectedBanner.id, body);
        setMessage("Đã lưu banner.");
      } else {
        await contentManagementApi.createWithMedia("banners", body);
        setMessage("Đã tạo banner mới.");
      }

      backToMediaList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveVideo = async (event) => {
    event.preventDefault();
    if (!selectedVideo?.id && !canCreateVideo) return;
    if (selectedVideo?.id && !canUpdateVideo) return;

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("sectionKey", videoForm.sectionKey);
      body.append("pageKey", inferPageFromSection(videoForm.sectionKey));
      if (videoForm.title) body.append("title", videoForm.title);
      if (videoForm.description) body.append("description", videoForm.description);
      if (videoForm.videoUrl) body.append("videoUrl", videoForm.videoUrl);
      if (videoForm.video) body.append("video", videoForm.video);
      if (videoForm.poster) body.append("poster", videoForm.poster);
      body.append("autoplay", String(Boolean(videoForm.autoplay)));
      body.append("muted", String(Boolean(videoForm.muted)));
      body.append("loop", String(Boolean(videoForm.loop)));
      body.append("sortOrder", String(videoForm.sortOrder || 0));
      body.append("status", videoForm.status);

      if (selectedVideo?.id) {
        await contentManagementApi.updateWithMedia("videos", selectedVideo.id, body);
        setMessage("Đã lưu video.");
      } else {
        await contentManagementApi.createWithMedia("videos", body);
        setMessage("Đã tạo video mới.");
      }

      backToMediaList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editBanner = (item) => {
    setSelectedBanner(item);
    setSelectedVideo(null);
    setBannerForm({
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
      sortOrder: item.sortOrder || 0,
      status: item.status || "ACTIVE",
    });
    setTab("banners");
    setMode("edit");
  };

  const editVideo = (item) => {
    setSelectedVideo(item);
    setSelectedBanner(null);
    setVideoForm({
      sectionKey: item.sectionKey || "home.hero",
      title: item.title || "",
      description: item.description || "",
      videoUrl: item.videoUrl || "",
      video: null,
      poster: null,
      autoplay: Boolean(item.autoplay),
      muted: Boolean(item.muted),
      loop: Boolean(item.loop),
      sortOrder: item.sortOrder || 0,
      status: item.status || "ACTIVE",
    });
    setTab("videos");
    setMode("edit");
  };

  const removeBanner = async (item) => {
    if (!canDeleteBanner || !window.confirm(`Ẩn banner ${item.title || item.pageKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("banners", item.id);
      setMessage("Đã cập nhật banner.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeVideo = async (item) => {
    if (!canDeleteVideo || !window.confirm(`Ẩn video ${item.title || item.sectionKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("videos", item.id);
      setMessage("Đã cập nhật video.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Media website"
        title={mode === "list" ? "Banner và video trong một nơi" : `Media website / ${mode === "create" ? "Tạo mới" : "Chỉnh sửa"}`}
        description={mode === "list"
          ? "Quản lý media website theo hướng CMS, chia rõ từng loại nội dung nhưng không tách rời sidebar."
          : "Tạo mới hoặc chỉnh sửa media trong một màn hình riêng, để Product Manager thao tác dễ hơn."}
        actionLabel={mode === "list" ? (activeTab === "banners" ? (canCreateBanner ? "Tạo banner" : "") : (canCreateVideo ? "Tạo video" : "")) : "Quay lại"}
        onAction={mode === "list" ? (activeTab === "banners" ? openCreateBanner : openCreateVideo) : backToMediaList}
      />

      <div className={styles.segmented}>
        <button type="button" className={activeTab === "banners" ? styles.segmentedActive : styles.segmentedButton} onClick={() => setTab("banners")} disabled={!canReadBanner}>
          Banner
        </button>
        <button type="button" className={activeTab === "videos" ? styles.segmentedActive : styles.segmentedButton} onClick={() => setTab("videos")} disabled={!canReadVideo}>
          Video
        </button>
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      {activeTab === "banners" && mode === "list" && (
        <div className={styles.cardGrid}>
          {banners.map((item) => (
            <article key={item.id} className={styles.mediaCard}>
              <div className={styles.mediaPreview}>
                {item.desktopImageUrl ? <img src={item.desktopImageUrl} alt={item.alt || item.title || ""} /> : <div className={styles.thumbPlaceholder}>No image</div>}
              </div>
              <div className={styles.mediaCardBody}>
                <div>
                  <h3>{item.title || "Banner chưa đặt tên"}</h3>
                  <p>{PAGE_OPTIONS.find((option) => option.value === item.pageKey)?.label || item.pageKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thứ tự {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateBanner && <button type="button" onClick={() => editBanner(item)}>Sửa</button>}
                  {canDeleteBanner && <button type="button" className={styles.ghostDangerButton} onClick={() => removeBanner(item)}>Ẩn</button>}
                </div>
              </div>
            </article>
          ))}
          {!banners.length && <div className={styles.placeholderBox}>{loading ? "Đang tải banner..." : "Chưa có banner."}</div>}
        </div>
      )}

      {activeTab === "banners" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveBanner}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedBanner ? selectedBanner.title || "Chỉnh sửa banner" : "Tạo banner mới"}</h4>
            <span>{selectedBanner ? "Cập nhật banner hiển thị trên website client." : "Tạo banner mới cho website client."}</span>
          </div>
          <SelectField
            label="Trang hiển thị"
            value={bannerForm.pageKey}
            options={PAGE_OPTIONS}
            onChange={(value) => setBannerForm((current) => ({ ...current, pageKey: value }))}
          />
          <Field label="Tiêu đề" value={bannerForm.title} onChange={(value) => setBannerForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Subtitle" value={bannerForm.subtitle} rows={3} onChange={(value) => setBannerForm((current) => ({ ...current, subtitle: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA text" value={bannerForm.ctaText} onChange={(value) => setBannerForm((current) => ({ ...current, ctaText: value }))} />
            <Field label="CTA link" value={bannerForm.ctaLink} onChange={(value) => setBannerForm((current) => ({ ...current, ctaLink: value }))} />
          </div>
          <Field label="Alt ảnh" value={bannerForm.alt} onChange={(value) => setBannerForm((current) => ({ ...current, alt: value }))} />
          <FileField label="Ảnh desktop" onChange={(file) => setBannerForm((current) => ({ ...current, desktopImage: file }))} />
          <FileField label="Ảnh mobile" onChange={(file) => setBannerForm((current) => ({ ...current, mobileImage: file }))} />
          <div className={styles.formGrid}>
            <Field label="Bắt đầu hiển thị" type="date" value={bannerForm.startAt} onChange={(value) => setBannerForm((current) => ({ ...current, startAt: value }))} />
            <Field label="Kết thúc hiển thị" type="date" value={bannerForm.endAt} onChange={(value) => setBannerForm((current) => ({ ...current, endAt: value }))} />
          </div>
          <div className={styles.formGrid}>
            <Field label="Thứ tự hiển thị" type="number" value={bannerForm.sortOrder} onChange={(value) => setBannerForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={bannerForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setBannerForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedBanner ? "Lưu banner" : "Tạo banner"}
            </button>
          </div>
        </form>
      )}

      {activeTab === "videos" && mode === "list" && (
        <div className={styles.cardGrid}>
          {videos.map((item) => (
            <article key={item.id} className={styles.mediaCard}>
              <div className={styles.mediaPreview}>
                {item.posterUrl ? <img src={item.posterUrl} alt={item.title || ""} /> : <div className={styles.thumbPlaceholder}>Chưa có poster</div>}
              </div>
              <div className={styles.mediaCardBody}>
                <div>
                  <h3>{item.title || "Video chưa đặt tên"}</h3>
                  <p>{VIDEO_SECTION_OPTIONS.find((option) => option.value === item.sectionKey)?.label || item.sectionKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thứ tự {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateVideo && <button type="button" onClick={() => editVideo(item)}>Sửa</button>}
                  {canDeleteVideo && <button type="button" className={styles.ghostDangerButton} onClick={() => removeVideo(item)}>Ẩn</button>}
                </div>
              </div>
            </article>
          ))}
          {!videos.length && <div className={styles.placeholderBox}>{loading ? "Đang tải video..." : "Chưa có video."}</div>}
        </div>
      )}

      {activeTab === "videos" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveVideo}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedVideo ? selectedVideo.title || "Chỉnh sửa video" : "Tạo video mới"}</h4>
            <span>{selectedVideo ? "Cập nhật video hiển thị trên website client." : "Tạo video mới cho website client."}</span>
          </div>
          <SelectField
            label="Vị trí video"
            value={videoForm.sectionKey}
            options={VIDEO_SECTION_OPTIONS}
            onChange={(value) => setVideoForm((current) => ({ ...current, sectionKey: value }))}
          />
          <Field label="Tiêu đề" value={videoForm.title} onChange={(value) => setVideoForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Mô tả" value={videoForm.description} rows={4} onChange={(value) => setVideoForm((current) => ({ ...current, description: value }))} />
          <Field label="Video URL nếu không upload file" value={videoForm.videoUrl} onChange={(value) => setVideoForm((current) => ({ ...current, videoUrl: value }))} />
          <FileField label="Upload video" accept="video/*" onChange={(file) => setVideoForm((current) => ({ ...current, video: file }))} />
          <FileField label="Upload poster" accept="image/*" onChange={(file) => setVideoForm((current) => ({ ...current, poster: file }))} />
          <div className={styles.checkGroup}>
            <label className={styles.checkField}>
              <input type="checkbox" checked={Boolean(videoForm.autoplay)} onChange={(event) => setVideoForm((current) => ({ ...current, autoplay: event.target.checked }))} />
              Autoplay
            </label>
            <label className={styles.checkField}>
              <input type="checkbox" checked={Boolean(videoForm.muted)} onChange={(event) => setVideoForm((current) => ({ ...current, muted: event.target.checked }))} />
              Muted
            </label>
            <label className={styles.checkField}>
              <input type="checkbox" checked={Boolean(videoForm.loop)} onChange={(event) => setVideoForm((current) => ({ ...current, loop: event.target.checked }))} />
              Loop
            </label>
          </div>
          <div className={styles.formGrid}>
            <Field label="Thứ tự hiển thị" type="number" value={videoForm.sortOrder} onChange={(value) => setVideoForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={videoForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setVideoForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedVideo ? "Lưu video" : "Tạo video"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function SectionsPanel({ user, onPreviewChange, refreshToken }) {
  const [items, setItems] = useState([]);
  const [selectedKey, setSelectedKey] = useState(SECTION_OPTIONS[0].value);
  const [form, setForm] = useState(SECTION_EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("list");

  const canUpdate = hasPermission(user, "page_section.update");

  useEffect(() => {
    onPreviewChange(previewPathFromPageKey(inferPageFromSection(selectedKey)), mode !== "list");
  }, [mode, onPreviewChange, selectedKey]);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await contentManagementApi.list("pageSections");
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (key) => {
    setLoading(true);
    setError("");
    try {
      const data = await contentManagementApi.getSection(key);
      setForm({
        title: data.title || "",
        subtitle: data.subtitle || "",
        description: data.description || "",
        ctaLabel: data.ctaLabel || "",
        ctaHref: data.ctaHref || "",
        imageUrl: data.imageUrl || "",
        videoUrl: data.videoUrl || "",
        posterUrl: data.posterUrl || "",
        sortOrder: data.sortOrder || 0,
        status: data.status || "ACTIVE",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadList();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadList]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail(selectedKey);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail, selectedKey]);

  const save = async (event) => {
    event.preventDefault();
    if (!canUpdate) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.updateSection(selectedKey, {
        title: form.title || undefined,
        subtitle: form.subtitle || undefined,
        description: form.description || undefined,
        ctaLabel: form.ctaLabel || undefined,
        ctaHref: form.ctaHref || undefined,
        imageUrl: form.imageUrl || undefined,
        videoUrl: form.videoUrl || undefined,
        posterUrl: form.posterUrl || undefined,
        sortOrder: Number(form.sortOrder || 0),
        status: form.status,
      });
      setMessage("Đã lưu nội dung section.");
      setMode("list");
      await loadList();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedMeta = mapSectionMeta(selectedKey);
  const listMap = new Map(items.map((item) => [item.key, item]));

  const openEdit = (sectionKey) => {
    setSelectedKey(sectionKey);
    setMode("edit");
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Nội dung trang"
        title={mode === "list" ? "Section có sẵn" : "Nội dung trang / Chỉnh sửa"}
        description={mode === "list"
          ? "Chỉ sửa text, CTA và media cho những section đã được định nghĩa sẵn, không tạo layout mới."
          : "Đang chỉnh sửa một section có sẵn của website client."}
        actionLabel={mode === "list" ? "" : "Quay lại"}
        onAction={mode === "list" ? undefined : () => setMode("list")}
      />

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      {mode === "list" ? (
        <div className={styles.sectionList}>
          {SECTION_OPTIONS.map((item) => {
            const record = listMap.get(item.value);
            const active = item.value === selectedKey;

            return (
              <button
                key={item.value}
                type="button"
                className={`${styles.sectionCard} ${active ? styles.sectionCardActive : ""}`}
                onClick={() => openEdit(item.value)}
              >
                <div>
                  <span className={styles.sectionPage}>{item.page}</span>
                  <strong>{item.label}</strong>
                  <p>{item.note}</p>
                </div>
                <div className={styles.sectionCardSide}>
                  <StatusPill value={record?.status || "ACTIVE"} />
                  <span className={styles.linkLike}>Sửa</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <form className={styles.detailEditor} onSubmit={save}>
          <div className={styles.sectionTitleRow}>
            <div>
              <span className={styles.kicker}>{selectedMeta.page}</span>
              <h4>{selectedMeta.label}</h4>
            </div>
          </div>
          <Field label="Tiêu đề" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <Field label="Subtitle" value={form.subtitle} onChange={(value) => setForm((current) => ({ ...current, subtitle: value }))} />
          <TextAreaField label="Mô tả" value={form.description} rows={6} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA label" value={form.ctaLabel} onChange={(value) => setForm((current) => ({ ...current, ctaLabel: value }))} />
            <Field label="CTA link" value={form.ctaHref} onChange={(value) => setForm((current) => ({ ...current, ctaHref: value }))} />
          </div>
          <Field label="Ảnh hiển thị" value={form.imageUrl} onChange={(value) => setForm((current) => ({ ...current, imageUrl: value }))} />
          <Field label="Video hiển thị" value={form.videoUrl} onChange={(value) => setForm((current) => ({ ...current, videoUrl: value }))} />
          <Field label="Poster video" value={form.posterUrl} onChange={(value) => setForm((current) => ({ ...current, posterUrl: value }))} />
          <div className={styles.formGrid}>
            <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={form.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={() => setMode("list")}>Hủy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading || !canUpdate}>Lưu nội dung</button>
          </div>
        </form>
      )}
    </section>
  );
}

function ProductVariantsManager({ productId, canUpdate }) {
  const [variants, setVariants] = useState([]);
  const [form, setForm] = useState({
    id: "",
    name: "",
    sku: "",
    colorName: "",
    colorHex: "",
    priceOnline: "",
    pricePos: "",
    sortOrder: 0,
    status: "ACTIVE",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await contentManagementApi.listProductVariants(productId);
      setVariants(normalizeItems(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const resetForm = () => {
    setForm({
      id: "",
      name: "",
      sku: "",
      colorName: "",
      colorHex: "",
      priceOnline: "",
      pricePos: "",
      sortOrder: 0,
      status: "ACTIVE",
    });
  };

  const saveVariant = async (event) => {
    event.preventDefault();
    if (!canUpdate) return;
    setLoading(true);
    setError("");
    try {
      const payload = {
        name: form.name || undefined,
        sku: form.sku || undefined,
        colorName: form.colorName || undefined,
        colorHex: form.colorHex || undefined,
        priceOnline: form.priceOnline === "" ? undefined : Number(form.priceOnline),
        pricePos: form.pricePos === "" ? undefined : Number(form.pricePos),
        sortOrder: Number(form.sortOrder || 0),
        status: form.status,
      };

      if (form.id) {
        await contentManagementApi.updateProductVariant(form.id, payload);
      } else {
        await contentManagementApi.createProductVariant(productId, payload);
      }

      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editVariant = (variant) => {
    setForm({
      id: String(variant.id),
      name: variant.name || "",
      sku: variant.sku || "",
      colorName: variant.colorName || "",
      colorHex: variant.colorHex || "",
      priceOnline: variant.priceOnline || "",
      pricePos: variant.pricePos || "",
      sortOrder: variant.sortOrder || 0,
      status: variant.status || "ACTIVE",
    });
  };

  const removeVariant = async (variantId) => {
    if (!canUpdate || !window.confirm("Xoa bien the nay?")) return;
    setLoading(true);
    setError("");
    try {
      await contentManagementApi.removeProductVariant(variantId);
      if (String(form.id) === String(variantId)) resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mediaManager}>
      {error && <div className={styles.errorBox}>{error}</div>}
      <form className={styles.uploadBar} onSubmit={saveVariant}>
        <input placeholder="Ten bien the" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
        <input placeholder="SKU" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
        <input placeholder="Mau sac" value={form.colorName} onChange={(event) => setForm((current) => ({ ...current, colorName: event.target.value }))} />
        <input placeholder="#FFFFFF" value={form.colorHex} onChange={(event) => setForm((current) => ({ ...current, colorHex: event.target.value }))} />
        <input type="number" placeholder="Gia online" value={form.priceOnline} onChange={(event) => setForm((current) => ({ ...current, priceOnline: event.target.value }))} />
        <input type="number" placeholder="Gia POS" value={form.pricePos} onChange={(event) => setForm((current) => ({ ...current, pricePos: event.target.value }))} />
        <input type="number" placeholder="Thu tu" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))} />
        <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
        <button type="submit" className={styles.primaryButton} disabled={loading || !canUpdate}>
          {form.id ? "Luu bien the" : "Them bien the"}
        </button>
        {form.id ? <button type="button" className={styles.ghostButton} onClick={resetForm}>Huy</button> : null}
      </form>

      <div className={styles.mediaGrid}>
        {variants.map((variant) => (
          <article key={variant.id} className={styles.imageCard}>
            <div className={styles.imageCardBody}>
              <div className={styles.categoryMeta}>
                <StatusPill value={variant.status} />
                <span>{variant.colorName || variant.colorHex || "Default"}</span>
              </div>
              <strong>{variant.name || variant.sku || `Variant #${variant.id}`}</strong>
              <span>{variant.sku || "-"}</span>
              <span>{formatMoney(variant.priceOnline)} / {formatMoney(variant.pricePos)}</span>
              <div className={styles.rowActions}>
                <button type="button" onClick={() => editVariant(variant)} disabled={!canUpdate}>Sua</button>
                <button type="button" className={styles.ghostDangerButton} onClick={() => removeVariant(variant.id)} disabled={!canUpdate}>Xoa</button>
              </div>
            </div>
          </article>
        ))}
        {!variants.length && <div className={styles.placeholderBox}>{loading ? "Dang tai bien the..." : "Chua co bien the nao."}</div>}
      </div>
    </div>
  );
}

function ProductImagesManager({ productId, canCreate, canUpdate, canDelete }) {
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({ image: null, alt: "", sortOrder: 0, isPrimary: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await contentManagementApi.listProductImages(productId);
      setImages(normalizeItems(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const uploadImage = async (event) => {
    event.preventDefault();
    if (!canCreate || !form.image) return;
    setLoading(true);
    setError("");

    try {
      const body = new FormData();
      body.append("image", form.image);
      body.append("alt", form.alt || form.image.name);
      body.append("sortOrder", String(form.sortOrder || 0));
      body.append("isPrimary", String(Boolean(form.isPrimary)));
      await contentManagementApi.createProductImage(productId, body);
      setForm({ image: null, alt: "", sortOrder: 0, isPrimary: false });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateImage = async (image, patch) => {
    if (!canUpdate) return;
    setLoading(true);
    try {
      await contentManagementApi.updateProductImage(image.id, patch);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const setPrimary = async (imageId) => {
    if (!canUpdate) return;
    setLoading(true);
    try {
      await contentManagementApi.setPrimaryProductImage(imageId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (imageId) => {
    if (!canDelete || !window.confirm("Xóa ảnh khỏi sản phẩm?")) return;
    setLoading(true);
    try {
      await contentManagementApi.removeProductImage(imageId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mediaManager}>
      {error && <div className={styles.errorBox}>{error}</div>}

      {canCreate && (
        <form className={styles.uploadBar} onSubmit={uploadImage}>
          <input type="file" accept="image/*" onChange={(event) => setForm((current) => ({ ...current, image: event.target.files?.[0] || null }))} />
          <input placeholder="Alt text" value={form.alt} onChange={(event) => setForm((current) => ({ ...current, alt: event.target.value }))} />
          <input type="number" placeholder="Thứ tự" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))} />
          <label className={styles.checkField}>
            <input type="checkbox" checked={Boolean(form.isPrimary)} onChange={(event) => setForm((current) => ({ ...current, isPrimary: event.target.checked }))} />
            Ảnh chính
          </label>
          <button type="submit" className={styles.primaryButton} disabled={!form.image || loading}>Upload</button>
        </form>
      )}

      <div className={styles.mediaGrid}>
        {images.map((image) => (
          <article key={image.id} className={styles.imageCard}>
            {image.imageUrl ? <img src={image.imageUrl} alt={image.alt || ""} /> : <div className={styles.thumbPlaceholder}>Chưa có ảnh</div>}
            <div className={styles.imageCardBody}>
              <div className={styles.categoryMeta}>
                <StatusPill value={image.isPrimary ? "PRIMARY" : "GALLERY"} />
                <span>{image.width && image.height ? `${image.width} x ${image.height}` : "Cloud image"}</span>
              </div>
              <input
                defaultValue={image.alt || ""}
                placeholder="Alt text"
                onBlur={(event) => updateImage(image, { alt: event.target.value })}
                disabled={!canUpdate}
              />
              <input
                type="number"
                defaultValue={image.sortOrder || 0}
                onBlur={(event) => updateImage(image, { sortOrder: event.target.value })}
                disabled={!canUpdate}
              />
              <div className={styles.rowActions}>
                {canUpdate && <button type="button" onClick={() => setPrimary(image.id)}>Dat anh chinh</button>}
                {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(image.id)}>Xóa</button>}
              </div>
            </div>
          </article>
        ))}
        {!images.length && <div className={styles.placeholderBox}>{loading ? "Đang tải bộ ảnh..." : "Sản phẩm chưa có ảnh."}</div>}
      </div>
    </div>
  );
}

function PanelHeader({ kicker, title, description, actionLabel, onAction }) {
  return (
    <div className={styles.panelHeader}>
      <div>
        <span className={styles.kicker}>{kicker}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {actionLabel ? <button type="button" className={styles.primaryButton} onClick={onAction}>{actionLabel}</button> : null}
    </div>
  );
}

function FilterBar({ query, setQuery, status, setStatus, statusOptions, onRefresh }) {
  return (
    <div className={styles.filterBar}>
      <input placeholder="Tìm theo tên, mô tả..." value={query} onChange={(event) => setQuery(event.target.value)} />
      <select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">Tất cả trạng thái</option>
        {statusOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <button type="button" className={styles.ghostButton} onClick={onRefresh}>Tải lại</button>
    </div>
  );
}

function PaginationControls({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={styles.paginationBar}>
      <span>
        {firstItem}-{lastItem} / {totalItems}
      </span>
      <div className={styles.paginationActions}>
        <button type="button" onClick={() => onPageChange(1)} disabled={page === 1}>
          Đầu
        </button>
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}>
          Trước
        </button>
        <strong>{page} / {totalPages}</strong>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
          Sau
        </button>
        <button type="button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages}>
          Cuối
        </button>
      </div>
    </div>
  );
}

function StatusPill({ value }) {
  return <span className={styles.statusPill}>{value || "-"}</span>;
}

function Field({ label, value, onChange, type = "text", required = false }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input type={type} value={type === "date" ? toDateInput(value) : value ?? ""} onChange={(event) => onChange(event.target.value)} required={required} />
    </label>
  );
}

function TextAreaField({ label, value, onChange, rows = 4 }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <textarea rows={rows} value={value || ""} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function SelectField({ label, value, onChange, options, placeholder, allowEmpty = false, required = false }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <select value={value || ""} onChange={(event) => onChange(event.target.value)} required={required}>
        {(allowEmpty || placeholder) && <option value="">{placeholder || "Không chọn"}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function FileField({ label, onChange, accept }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input type="file" accept={accept} onChange={(event) => onChange(event.target.files?.[0] || null)} />
    </label>
  );
}

function CustomerPreviewPane({ previewPath, previewVersion, onRefresh, onSelectPath }) {
  const previewSrc = previewPath || "/";

  return (
    <aside className={styles.previewPane}>
      <div className={styles.previewCard}>
        <div className={styles.previewHeader}>
          <div>
            <span className={styles.kicker}>Preview client</span>
            <h3>Trang khách hàng</h3>
            <p>Xem ngay trang client bên cạnh trong lúc chỉnh sửa nội dung.</p>
          </div>
          <div className={styles.previewActions}>
            <button type="button" className={styles.ghostButton} onClick={onRefresh}>Tải lại</button>
            <a className={styles.primaryButton} href={previewSrc} target="_blank" rel="noreferrer">Mở riêng</a>
          </div>
        </div>

        <div className={styles.previewTabs}>
          {CUSTOMER_PREVIEW_OPTIONS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={previewSrc === item.path ? styles.previewTabActive : styles.previewTab}
              onClick={() => onSelectPath(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.previewMeta}>
          <span>Đang xem</span>
          <strong>{previewSrc}</strong>
        </div>

        <div className={styles.previewFrameWrap}>
          <iframe
            key={`${previewSrc}-${previewVersion}`}
            className={styles.previewFrame}
            src={previewSrc}
            title="Customer preview"
            loading="lazy"
          />
        </div>
      </div>
    </aside>
  );
}

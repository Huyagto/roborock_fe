"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getDashboardPathForRole } from "@/components/dashboard/roleAccess";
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

const PAGE_OPTIONS = [
  { value: "home", label: "Trang chu" },
  { value: "product", label: "Trang san pham" },
  { value: "introduce", label: "Trang gioi thieu" },
  { value: "promotion", label: "Trang khuyen mai" },
  { value: "store", label: "Trang cua hang" },
];

const CUSTOMER_PREVIEW_OPTIONS = [
  { value: "home", label: "Trang chu", path: "/" },
  { value: "introduce", label: "Gioi thieu", path: "/introduce" },
  { value: "product", label: "San pham", path: "/products" },
  { value: "store", label: "Cua hang", path: "/store" },
];

const VIDEO_SECTION_OPTIONS = [
  { value: "home.hero", label: "Hero trang chu" },
  { value: "home.brand_video", label: "Video thuong hieu trang chu" },
  { value: "hero", label: "Hero chung" },
  { value: "product-intro", label: "Gioi thieu san pham" },
  { value: "brand-story", label: "Cau chuyen thuong hieu" },
];

const SECTION_OPTIONS = [
  { value: "home.hero", page: "Trang chu", label: "Hero dau trang", note: "Tieu de, CTA va media hero." },
  { value: "home.featured_products", page: "Trang chu", label: "San pham noi bat", note: "Text va CTA cho khu san pham noi bat." },
  { value: "home.brand_video", page: "Trang chu", label: "Video thuong hieu", note: "Noi dung gioi thieu video thuong hieu." },
  { value: "introduce.hero", page: "Gioi thieu", label: "Hero gioi thieu", note: "Noi dung mo dau trang gioi thieu." },
  { value: "introduce.story", page: "Gioi thieu", label: "Cau chuyen thuong hieu", note: "Text va media cho story section." },
  { value: "products.banner", page: "San pham", label: "Banner trang san pham", note: "Noi dung banner cho trang danh muc san pham." },
];

const PRODUCT_EMPTY = {
  name: "",
  shortDescription: "",
  description: "",
  categoryId: "",
  priceOnline: "",
  pricePos: "",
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
    note: "Noi dung hien thi cho website.",
  };
}

function previewPathFromPageKey(pageKey) {
  return CUSTOMER_PREVIEW_OPTIONS.find((item) => item.value === pageKey)?.path || "/";
}

export default function OverviewPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("overview");
  const [previewConfig, setPreviewConfig] = useState({ visible: false, path: "/" });
  const [previewVersion, setPreviewVersion] = useState(0);

  const visibleNavItems = CONTENT_MANAGEMENT_FEATURES.filter((item) => hasFeatureAccess(user, item));
  const effectiveActiveSection = visibleNavItems.some((item) => item.key === activeSection)
    ? activeSection
    : visibleNavItems[0]?.key || "overview";

  const titleMap = {
    overview: "CMS noi dung website",
    products: "San pham",
    categories: "Danh muc",
    media: "Media website",
    sections: "Noi dung trang",
  };

  useEffect(() => {
    const targetPath = getDashboardPathForRole(user?.role);
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user?.role]);

  const handlePreviewChange = useCallback((path = "/", visible = true) => {
    setPreviewConfig({ path, visible });
  }, []);

  if (!user) return null;

  if (!hasAnyPermission(user, CONTENT_MANAGEMENT_ENTRY_PERMISSIONS)) {
    return <AccessDenied user={user} onLogout={logout} />;
  }

  return (
    <div className={styles.dashboardLayout}>
      <SideNav activeLabel={effectiveActiveSection} onSelect={setActiveSection} onLogout={logout} user={user} />

      <div className={styles.mainArea}>
        <TopNav title={titleMap[effectiveActiveSection] || "CMS noi dung website"} />
        <main className={styles.dashboardCanvas}>
          <div className={`${styles.workspaceGrid} ${previewConfig.visible ? "" : styles.workspaceGridSingle}`}>
            <div className={styles.workspaceMain}>
              {effectiveActiveSection === "overview" && <OverviewHome setActiveSection={setActiveSection} user={user} />}
              {effectiveActiveSection === "products" && hasPermission(user, "product.read") && <ProductsPanel user={user} onPreviewChange={handlePreviewChange} />}
              {effectiveActiveSection === "categories" && hasPermission(user, "category.read") && <CategoriesPanel user={user} onPreviewChange={handlePreviewChange} />}
              {effectiveActiveSection === "media" && <MediaPanel user={user} onPreviewChange={handlePreviewChange} />}
              {effectiveActiveSection === "sections" && hasPermission(user, "page_section.read") && <SectionsPanel user={user} onPreviewChange={handlePreviewChange} />}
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
        </main>
      </div>
    </div>
  );
}

function AccessDenied({ user, onLogout }) {
  return (
    <main className={styles.accessScreen}>
      <section className={styles.accessCard}>
        <span className={styles.kicker}>Access denied</span>
        <h1>Khong co quyen quan ly noi dung</h1>
        <p>
          Tai khoan {user.email || user.fullName || "hien tai"} dang khong co quyen Product Manager cho CMS nay.
        </p>
        <button type="button" onClick={onLogout}>Dang xuat</button>
      </section>
    </main>
  );
}

function OverviewHome({ setActiveSection, user }) {
  const cards = [
    { key: "products", label: "San pham", text: "Quan ly ten, mo ta, gia, trang thai va bo anh san pham.", show: hasPermission(user, "product.read") },
    { key: "categories", label: "Danh muc", text: "Cap nhat hinh hero, thu tu va thong tin collection hien thi.", show: hasPermission(user, "category.read") },
    { key: "media", label: "Media website", text: "Gom banner va video website trong mot noi duy nhat.", show: hasPermission(user, "banner.read") || hasPermission(user, "video.read") },
    { key: "sections", label: "Noi dung trang", text: "Sua text, CTA va media cho cac section co san.", show: hasPermission(user, "page_section.read") },
  ];

  return (
    <section className={styles.overview}>
      <div className={styles.heroPanel}>
        <div>
          <span className={styles.kicker}>Content operations</span>
          <h2>CMS danh cho Product Manager, khong phai man hinh developer</h2>
          <p>
            Ban chi sua noi dung hien thi tren website client. Layout, route, quyen he thong, don hang va thanh toan
            van nam ngoai module nay.
          </p>
        </div>
        <div className={styles.heroStats}>
          <StatTile label="Phan he mo" value={cards.filter((item) => item.show).length} />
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

function ProductsPanel({ user, onPreviewChange }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(PRODUCT_EMPTY);

  const canCreate = hasPermission(user, "product.create");
  const canUpdate = hasPermission(user, "product.update");
  const canDelete = hasPermission(user, "product.delete");

  useEffect(() => {
    onPreviewChange("/products", false);
  }, [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsData, categoriesData] = await Promise.all([
        contentManagementApi.list("products", { limit: 100, search: query, status }),
        contentManagementApi.list("categories", { limit: 100 }),
      ]);
      setItems(normalizeItems(productsData));
      setCategories(normalizeItems(categoriesData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query, status]);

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
      shortDescription: item.shortDescription || "",
      description: item.description || "",
      categoryId: item.categoryId ? String(item.categoryId) : "",
      priceOnline: item.priceOnline || "",
      pricePos: item.pricePos || "",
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
        shortDescription: form.shortDescription || undefined,
        description: form.description || undefined,
        categoryId: Number(form.categoryId),
        priceOnline: Number(form.priceOnline || 0),
        pricePos: form.pricePos === "" ? undefined : Number(form.pricePos),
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
    if (!canDelete || !window.confirm(`An san pham ${item.name}?`)) return;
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

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="San pham client"
        title="Danh sach san pham"
        description="Sua noi dung san pham trong mot drawer lon, gom ca thong tin hien thi va bo anh."
        actionLabel={canCreate ? "Tao san pham" : ""}
        onAction={openCreate}
      />

      <FilterBar
        query={query}
        setQuery={setQuery}
        status={status}
        setStatus={setStatus}
        statusOptions={PRODUCT_STATUS_OPTIONS}
        onRefresh={load}
      />

      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>San pham</th>
              <th>Danh muc</th>
              <th>Gia online</th>
              <th>Hien thi</th>
              <th>Noi bat</th>
              <th>Thu tu</th>
              <th>Thao tac</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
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
                <td>{item.category?.name || "-"}</td>
                <td>{formatMoney(item.priceOnline)}</td>
                <td><StatusPill value={item.displayStatus} /></td>
                <td>{item.isFeatured ? "Co" : "Khong"}</td>
                <td>{item.sortOrder || 0}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>Sua</button>}
                    {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>An</button>}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className={styles.emptyRow}>{loading ? "Dang tai du lieu..." : "Chua co san pham."}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isDrawerOpen && (
        <div className={styles.drawerOverlay} role="presentation" onClick={closeDrawer}>
          <aside className={styles.drawer} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.kicker}>{selected ? "Chinh sua san pham" : "San pham moi"}</span>
                <h3>{selected?.name || "Thong tin san pham"}</h3>
                <p>Chi hien cac field Product Manager can thao tac cho website client.</p>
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
                  <SelectField
                    label="Danh muc"
                    value={form.categoryId}
                    required
                    options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
                    placeholder="Chon danh muc"
                    onChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
                  />
                  <TextAreaField
                    label="Mo ta ngan"
                    value={form.shortDescription}
                    onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))}
                    rows={3}
                  />
                  <TextAreaField
                    label="Mo ta chi tiet"
                    value={form.description}
                    onChange={(value) => setForm((current) => ({ ...current, description: value }))}
                    rows={7}
                  />
                </div>
              </section>

              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Gia ban va hien thi</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Gia online" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Gia POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField
                    label="Trang thai hien thi"
                    value={form.displayStatus}
                    options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                    onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))}
                  />
                  <Field label="Thu tu hien thi" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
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
                  <h4>Bo anh san pham</h4>
                  <span>{selected?.id ? "Co the doi anh chinh va upload gallery ngay tai day." : "Luu san pham truoc de them anh."}</span>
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
                <button type="submit" className={styles.primaryButton} disabled={loading}>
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

function CategoriesPanel({ user, onPreviewChange }) {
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
        setMessage("Da luu danh muc.");
      } else {
        await contentManagementApi.createWithMedia("categories", body);
        setMessage("Da tao danh muc moi.");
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
    if (!canDelete || !window.confirm(`An danh muc ${item.name}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("categories", item.id);
      setMessage("Da cap nhat danh muc.");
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
        kicker="Danh muc client"
        title={mode === "list" ? "Hinh hero va collection" : `Danh muc / ${mode === "create" ? "Tao moi" : "Chinh sua"}`}
        description={mode === "list"
          ? "Cap nhat hinh dai dien, hinh hero va thu tu danh muc ma khong can mo field ky thuat."
          : "Form chinh sua duoc tach rieng khoi danh sach de Product Manager thao tac de hon."}
        actionLabel={mode === "list" ? (canCreate ? "Tao danh muc" : "") : "Quay lai"}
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
                  <p>{item.description || "Chua co mo ta cho danh muc nay."}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thu tu {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdate && <button type="button" onClick={() => edit(item)}>Sua</button>}
                  {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>An</button>}
                </div>
              </div>
            </article>
          ))}
          {!items.length && <div className={styles.placeholderBox}>{loading ? "Dang tai danh muc..." : "Chua co danh muc."}</div>}
        </div>
      ) : canCreate || canUpdate ? (
        <form className={styles.detailEditor} onSubmit={save}>
            <div className={styles.sectionTitleRow}>
              <h4>{selected ? selected.name : "Danh muc moi"}</h4>
              <span>{selected ? "Cap nhat collection hien thi tren website client." : "Tao collection moi cho website client."}</span>
            </div>
            <Field label="Ten danh muc" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
            <TextAreaField label="Mo ta" value={form.description} rows={4} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
            <Field label="Alt hinh hero" value={form.heroAlt} onChange={(value) => setForm((current) => ({ ...current, heroAlt: value }))} />
            <SelectField
              label="Danh muc cha"
              value={form.parentId}
              options={items.filter((item) => item.id !== selected?.id).map((item) => ({ value: String(item.id), label: item.name }))}
              placeholder="Khong co"
              allowEmpty
              onChange={(value) => setForm((current) => ({ ...current, parentId: value }))}
            />
            <div className={styles.formGrid}>
              <Field label="Thu tu hien thi" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
              <SelectField
                label="Trang thai"
                value={form.status}
                options={CATEGORY_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
              />
            </div>
            <FileField label="Anh danh muc" onChange={(file) => setForm((current) => ({ ...current, image: file }))} />
            <FileField label="Anh hero" onChange={(file) => setForm((current) => ({ ...current, heroImage: file }))} />
            <div className={styles.formActions}>
              <button type="button" className={styles.ghostButton} onClick={backToList}>Huy</button>
              <button type="submit" className={styles.primaryButton} disabled={loading}>
                {selected ? "Luu danh muc" : "Tao danh muc"}
              </button>
            </div>
        </form>
      ) : null}
    </section>
  );
}

function MediaPanel({ user, onPreviewChange }) {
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
        setMessage("Da luu banner.");
      } else {
        await contentManagementApi.createWithMedia("banners", body);
        setMessage("Da tao banner moi.");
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
        setMessage("Da luu video.");
      } else {
        await contentManagementApi.createWithMedia("videos", body);
        setMessage("Da tao video moi.");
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
    if (!canDeleteBanner || !window.confirm(`An banner ${item.title || item.pageKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("banners", item.id);
      setMessage("Da cap nhat banner.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeVideo = async (item) => {
    if (!canDeleteVideo || !window.confirm(`An video ${item.title || item.sectionKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("videos", item.id);
      setMessage("Da cap nhat video.");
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
        title={mode === "list" ? "Banner va video trong mot noi" : `Media website / ${mode === "create" ? "Tao moi" : "Chinh sua"}`}
        description={mode === "list"
          ? "Quan ly media website theo huong CMS, chia ro tung loai noi dung nhung khong tach roi sidebar."
          : "Tao moi hoac chinh sua media trong mot man hinh rieng, de Product Manager thao tac de hon."}
        actionLabel={mode === "list" ? (activeTab === "banners" ? (canCreateBanner ? "Tao banner" : "") : (canCreateVideo ? "Tao video" : "")) : "Quay lai"}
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
                  <h3>{item.title || "Banner chua dat ten"}</h3>
                  <p>{PAGE_OPTIONS.find((option) => option.value === item.pageKey)?.label || item.pageKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thu tu {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateBanner && <button type="button" onClick={() => editBanner(item)}>Sua</button>}
                  {canDeleteBanner && <button type="button" className={styles.ghostDangerButton} onClick={() => removeBanner(item)}>An</button>}
                </div>
              </div>
            </article>
          ))}
          {!banners.length && <div className={styles.placeholderBox}>{loading ? "Dang tai banner..." : "Chua co banner."}</div>}
        </div>
      )}

      {activeTab === "banners" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveBanner}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedBanner ? selectedBanner.title || "Chinh sua banner" : "Tao banner moi"}</h4>
            <span>{selectedBanner ? "Cap nhat banner hien thi tren website client." : "Tao banner moi cho website client."}</span>
          </div>
          <SelectField
            label="Trang hien thi"
            value={bannerForm.pageKey}
            options={PAGE_OPTIONS}
            onChange={(value) => setBannerForm((current) => ({ ...current, pageKey: value }))}
          />
          <Field label="Tieu de" value={bannerForm.title} onChange={(value) => setBannerForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Subtitle" value={bannerForm.subtitle} rows={3} onChange={(value) => setBannerForm((current) => ({ ...current, subtitle: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA text" value={bannerForm.ctaText} onChange={(value) => setBannerForm((current) => ({ ...current, ctaText: value }))} />
            <Field label="CTA link" value={bannerForm.ctaLink} onChange={(value) => setBannerForm((current) => ({ ...current, ctaLink: value }))} />
          </div>
          <Field label="Alt anh" value={bannerForm.alt} onChange={(value) => setBannerForm((current) => ({ ...current, alt: value }))} />
          <FileField label="Anh desktop" onChange={(file) => setBannerForm((current) => ({ ...current, desktopImage: file }))} />
          <FileField label="Anh mobile" onChange={(file) => setBannerForm((current) => ({ ...current, mobileImage: file }))} />
          <div className={styles.formGrid}>
            <Field label="Bat dau hien thi" type="date" value={bannerForm.startAt} onChange={(value) => setBannerForm((current) => ({ ...current, startAt: value }))} />
            <Field label="Ket thuc hien thi" type="date" value={bannerForm.endAt} onChange={(value) => setBannerForm((current) => ({ ...current, endAt: value }))} />
          </div>
          <div className={styles.formGrid}>
            <Field label="Thu tu hien thi" type="number" value={bannerForm.sortOrder} onChange={(value) => setBannerForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trang thai"
              value={bannerForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setBannerForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Huy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedBanner ? "Luu banner" : "Tao banner"}
            </button>
          </div>
        </form>
      )}

      {activeTab === "videos" && mode === "list" && (
        <div className={styles.cardGrid}>
          {videos.map((item) => (
            <article key={item.id} className={styles.mediaCard}>
              <div className={styles.mediaPreview}>
                {item.posterUrl ? <img src={item.posterUrl} alt={item.title || ""} /> : <div className={styles.thumbPlaceholder}>No poster</div>}
              </div>
              <div className={styles.mediaCardBody}>
                <div>
                  <h3>{item.title || "Video chua dat ten"}</h3>
                  <p>{VIDEO_SECTION_OPTIONS.find((option) => option.value === item.sectionKey)?.label || item.sectionKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thu tu {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateVideo && <button type="button" onClick={() => editVideo(item)}>Sua</button>}
                  {canDeleteVideo && <button type="button" className={styles.ghostDangerButton} onClick={() => removeVideo(item)}>An</button>}
                </div>
              </div>
            </article>
          ))}
          {!videos.length && <div className={styles.placeholderBox}>{loading ? "Dang tai video..." : "Chua co video."}</div>}
        </div>
      )}

      {activeTab === "videos" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveVideo}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedVideo ? selectedVideo.title || "Chinh sua video" : "Tao video moi"}</h4>
            <span>{selectedVideo ? "Cap nhat video hien thi tren website client." : "Tao video moi cho website client."}</span>
          </div>
          <SelectField
            label="Vi tri video"
            value={videoForm.sectionKey}
            options={VIDEO_SECTION_OPTIONS}
            onChange={(value) => setVideoForm((current) => ({ ...current, sectionKey: value }))}
          />
          <Field label="Tieu de" value={videoForm.title} onChange={(value) => setVideoForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Mo ta" value={videoForm.description} rows={4} onChange={(value) => setVideoForm((current) => ({ ...current, description: value }))} />
          <Field label="Video URL neu khong upload file" value={videoForm.videoUrl} onChange={(value) => setVideoForm((current) => ({ ...current, videoUrl: value }))} />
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
            <Field label="Thu tu hien thi" type="number" value={videoForm.sortOrder} onChange={(value) => setVideoForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trang thai"
              value={videoForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setVideoForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Huy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedVideo ? "Luu video" : "Tao video"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function SectionsPanel({ user, onPreviewChange }) {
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
      setMessage("Da luu noi dung section.");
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
        kicker="Noi dung trang"
        title={mode === "list" ? "Section co san" : "Noi dung trang / Chinh sua"}
        description={mode === "list"
          ? "Chi sua text, CTA va media cho nhung section da duoc dinh nghia san, khong tao layout moi."
          : "Dang chinh sua mot section co san cua website client."}
        actionLabel={mode === "list" ? "" : "Quay lai"}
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
                  <span className={styles.linkLike}>Sua</span>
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
          <Field label="Tieu de" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <Field label="Subtitle" value={form.subtitle} onChange={(value) => setForm((current) => ({ ...current, subtitle: value }))} />
          <TextAreaField label="Mo ta" value={form.description} rows={6} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA label" value={form.ctaLabel} onChange={(value) => setForm((current) => ({ ...current, ctaLabel: value }))} />
            <Field label="CTA link" value={form.ctaHref} onChange={(value) => setForm((current) => ({ ...current, ctaHref: value }))} />
          </div>
          <Field label="Anh hien thi" value={form.imageUrl} onChange={(value) => setForm((current) => ({ ...current, imageUrl: value }))} />
          <Field label="Video hien thi" value={form.videoUrl} onChange={(value) => setForm((current) => ({ ...current, videoUrl: value }))} />
          <Field label="Poster video" value={form.posterUrl} onChange={(value) => setForm((current) => ({ ...current, posterUrl: value }))} />
          <div className={styles.formGrid}>
            <Field label="Thu tu hien thi" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trang thai"
              value={form.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={() => setMode("list")}>Huy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading || !canUpdate}>Luu noi dung</button>
          </div>
        </form>
      )}
    </section>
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
    if (!canDelete || !window.confirm("Xoa anh khoi san pham?")) return;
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
          <input type="number" placeholder="Thu tu" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))} />
          <label className={styles.checkField}>
            <input type="checkbox" checked={Boolean(form.isPrimary)} onChange={(event) => setForm((current) => ({ ...current, isPrimary: event.target.checked }))} />
            Anh chinh
          </label>
          <button type="submit" className={styles.primaryButton} disabled={!form.image || loading}>Upload</button>
        </form>
      )}

      <div className={styles.mediaGrid}>
        {images.map((image) => (
          <article key={image.id} className={styles.imageCard}>
            {image.imageUrl ? <img src={image.imageUrl} alt={image.alt || ""} /> : <div className={styles.thumbPlaceholder}>No image</div>}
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
                {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(image.id)}>Xoa</button>}
              </div>
            </div>
          </article>
        ))}
        {!images.length && <div className={styles.placeholderBox}>{loading ? "Dang tai bo anh..." : "San pham chua co anh."}</div>}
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
      <input placeholder="Tim theo ten, mo ta..." value={query} onChange={(event) => setQuery(event.target.value)} />
      <select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">Tat ca trang thai</option>
        {statusOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <button type="button" className={styles.ghostButton} onClick={onRefresh}>Tai lai</button>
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
        {(allowEmpty || placeholder) && <option value="">{placeholder || "Khong chon"}</option>}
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
            <h3>Trang khach hang</h3>
            <p>Xem ngay trang client ben canh trong luc chinh sua noi dung.</p>
          </div>
          <div className={styles.previewActions}>
            <button type="button" className={styles.ghostButton} onClick={onRefresh}>Tai lai</button>
            <a className={styles.primaryButton} href={previewSrc} target="_blank" rel="noreferrer">Mo rieng</a>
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
          <span>Dang xem</span>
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

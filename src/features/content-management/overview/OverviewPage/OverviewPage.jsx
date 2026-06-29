"use client";

import { useCallback, useEffect, useState } from "react";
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

const PAGE_OPTIONS = [
  { value: "home", label: "Trang chu" },
  { value: "product", label: "Trang san pham" },
  { value: "introduce", label: "Trang gioi thieu" },
  { value: "promotion", label: "Trang khuyến mãi" },
  { value: "store", label: "Trang cua hang" },
];

const CUSTOMER_PREVIEW_OPTIONS = [
  { value: "home", label: "Trang chu", path: "/" },
  { value: "introduce", label: "Gioi thieu", path: "/introduce" },
  { value: "product", label: "San pham", path: "/products" },
  { value: "store", label: "Cua hang", path: "/store" },
];

const VIDEO_SECTION_OPTIONS = [
  { value: "home.hero", label: "Hero trang chá»§" },
  { value: "home.brand_video", label: "Video thÆ°Æ¡ng hiá»‡u trang chá»§" },
  { value: "hero", label: "Hero chung" },
  { value: "product-intro", label: "Giá»›i thiá»‡u sáº£n pháº©m" },
  { value: "brand-story", label: "CÃ¢u chuyá»‡n thÆ°Æ¡ng hiá»‡u" },
];

const SECTION_OPTIONS = [
  { value: "home.hero", page: "Trang chá»§", label: "Hero Ä‘áº§u trang", note: "TiÃªu Ä‘á», CTA vÃ  media hero." },
  { value: "home.featured_products", page: "Trang chá»§", label: "Sáº£n pháº©m ná»•i báº­t", note: "Text vÃ  CTA cho khu sáº£n pháº©m ná»•i báº­t." },
  { value: "home.brand_video", page: "Trang chá»§", label: "Video thÆ°Æ¡ng hiá»‡u", note: "Ná»™i dung giá»›i thiá»‡u video thÆ°Æ¡ng hiá»‡u." },
  { value: "introduce.hero", page: "Giá»›i thiá»‡u", label: "Hero giá»›i thiá»‡u", note: "Ná»™i dung má»Ÿ Ä‘áº§u trang giá»›i thiá»‡u." },
  { value: "introduce.story", page: "Giá»›i thiá»‡u", label: "CÃ¢u chuyá»‡n thÆ°Æ¡ng hiá»‡u", note: "Text vÃ  media cho story section." },
  { value: "products.banner", page: "Sáº£n pháº©m", label: "Banner trang sáº£n pháº©m", note: "Ná»™i dung banner cho trang danh má»¥c sáº£n pháº©m." },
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
    note: "Ná»™i dung hiá»ƒn thá»‹ cho website.",
  };
}

function previewPathFromPageKey(pageKey) {
  return CUSTOMER_PREVIEW_OPTIONS.find((item) => item.value === pageKey)?.path || "/";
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
    overview: "CMS ná»™i dung website",
    products: "Sáº£n pháº©m",
    categories: "Danh má»¥c",
    media: "Media website",
    sections: "Ná»™i dung trang",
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
        {effectiveActiveSection === "products" && hasPermission(user, "product.read") && <ProductsPanel key={`products-${realtimeTick}`} user={user} onPreviewChange={handlePreviewChange} refreshToken={realtimeTick} />}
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
        <TopNav title={titleMap[effectiveActiveSection] || "CMS ná»™i dung website"} />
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
        <h1>KhÃ´ng cÃ³ quyá»n quáº£n lÃ½ ná»™i dung</h1>
        <p>
          TÃ i khoáº£n {user.email || user.fullName || "hiá»‡n táº¡i"} Ä‘ang khÃ´ng cÃ³ quyá»n Product Manager cho CMS nÃ y.
        </p>
        <button type="button" onClick={onLogout}>ÄÄƒng xuáº¥t</button>
      </section>
    </main>
  );
}

function OverviewHome({ setActiveSection, user }) {
  const cards = [
    { key: "products", label: "Sáº£n pháº©m", text: "Quáº£n lÃ½ tÃªn, mÃ´ táº£, giÃ¡, tráº¡ng thÃ¡i vÃ  bá»™ áº£nh sáº£n pháº©m.", show: hasPermission(user, "product.read") },
    { key: "categories", label: "Danh má»¥c", text: "Cáº­p nháº­t hÃ¬nh hero, thá»© tá»± vÃ  thÃ´ng tin collection hiá»ƒn thá»‹.", show: hasPermission(user, "category.read") },
    { key: "media", label: "Media website", text: "Gá»™p banner vÃ  video website trong má»™t nÆ¡i duy nháº¥t.", show: hasPermission(user, "banner.read") || hasPermission(user, "video.read") },
    { key: "sections", label: "Ná»™i dung trang", text: "Sá»­a text, CTA vÃ  media cho cÃ¡c section cÃ³ sáºµn.", show: hasPermission(user, "page_section.read") },
  ];

  return (
    <section className={styles.overview}>
      <div className={styles.heroPanel}>
        <div>
          <span className={styles.kicker}>Content operations</span>
          <h2>CMS dÃ nh cho Product Manager, khÃ´ng pháº£i mÃ n hÃ¬nh developer</h2>
          <p>
            Báº¡n chá»‰ sá»­a ná»™i dung hiá»ƒn thá»‹ trÃªn website client. Layout, route, quyá»n há»‡ thá»‘ng, Ä‘Æ¡n hÃ ng vÃ  thanh toÃ¡n
            váº«n náº±m ngoÃ i module nÃ y.
          </p>
        </div>
        <div className={styles.heroStats}>
          <StatTile label="PhÃ¢n há»‡ má»Ÿ" value={cards.filter((item) => item.show).length} />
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
        setMessage("Đã lưu thay đổi sản phẩm.");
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
    if (!canDelete || !window.confirm(`áº¨n sáº£n pháº©m ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentManagementApi.remove("products", item.id);
      setMessage("ÄÃ£ cáº­p nháº­t tráº¡ng thÃ¡i sáº£n pháº©m.");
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
        kicker="Sáº£n pháº©m client"
        title="Danh sÃ¡ch sáº£n pháº©m"
        description="Sá»­a ná»™i dung sáº£n pháº©m trong má»™t drawer lá»›n, gá»“m cáº£ thÃ´ng tin hiá»ƒn thá»‹ vÃ  bá»™ áº£nh."
        actionLabel={canCreate ? "Táº¡o sáº£n pháº©m" : ""}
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
              <th>Sáº£n pháº©m</th>
              <th>Danh má»¥c</th>
              <th>Gi? online</th>
              <th>Hiá»ƒn thá»‹</th>
              <th>N?i b?t</th>
              <th>Thá»© tá»±</th>
              <th>Thao t?c</th>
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
                <td>{item.isFeatured ? "CÃ³" : "KhÃ´ng"}</td>
                <td>{item.sortOrder || 0}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>S?a</button>}
                    {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>?n</button>}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className={styles.emptyRow}>{loading ? "Äang táº£i dá»¯ liá»‡u..." : "ChÆ°a cÃ³ sáº£n pháº©m."}</td>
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
                <span className={styles.kicker}>{selected ? "Chá»‰nh sá»­a sáº£n pháº©m" : "Sáº£n pháº©m má»›i"}</span>
                <h3>{selected?.name || "ThÃ´ng tin sáº£n pháº©m"}</h3>
                <p>Chi hien cac field Product Manager can thao tac cho website client.</p>
              </div>
              <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
            </div>

            <form className={styles.drawerBody} onSubmit={save}>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}>
                  <h4>Thong tin co ban</h4>
                </div>
                <div className={styles.formGrid}>
                  <Field label="Ten san pham" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
                  <SelectField
                    label="Danh má»¥c"
                    value={form.categoryId}
                    required
                    options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
                    placeholder="Chon danh muc"
                    onChange={(value) => setForm((current) => ({ ...current, categoryId: value }))}
                  />
                  <TextAreaField
                    label="MÃ´ táº£ ngáº¯n"
                    value={form.shortDescription}
                    onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))}
                    rows={3}
                  />
                  <TextAreaField
                    label="MÃ´ táº£ chi tiáº¿t"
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
                  <Field label="GiÃ¡ online" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Gia POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField
                    label="Tráº¡ng thÃ¡i hiá»ƒn thá»‹"
                    value={form.displayStatus}
                    options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                    onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))}
                  />
                  <Field label="Thá»© tá»± hiá»ƒn thá»‹" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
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
                  <span>{selected?.id ? "CÃ³ thá»ƒ Ä‘á»•i áº£nh chÃ­nh vÃ  upload gallery ngay táº¡i Ä‘Ã¢y." : "LÆ°u sáº£n pháº©m trÆ°á»›c Ä‘á»ƒ thÃªm áº£nh."}</span>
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
                <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
                <button type="submit" className={styles.primaryButton} disabled={loading}>
                  {selected ? "LÆ°u thay Ä‘á»•i" : "Táº¡o sáº£n pháº©m"}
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
    if (!canDelete || !window.confirm(`áº¨n danh má»¥c ${item.name}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("categories", item.id);
      setMessage("ÄÃ£ cáº­p nháº­t danh má»¥c.");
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
        kicker="Danh má»¥c client"
        title={mode === "list" ? "HÃ¬nh hero vÃ  collection" : `Danh má»¥c / ${mode === "create" ? "Táº¡o má»›i" : "Chá»‰nh sá»­a"}`}
        description={mode === "list"
          ? "Cáº­p nháº­t hÃ¬nh Ä‘áº¡i diá»‡n, hÃ¬nh hero vÃ  thá»© tá»± danh má»¥c mÃ  khÃ´ng cáº§n má»Ÿ field ká»¹ thuáº­t."
          : "Form chá»‰nh sá»­a Ä‘Æ°á»£c tÃ¡ch riÃªng khá»i danh sÃ¡ch Ä‘á»ƒ Product Manager thao tÃ¡c dá»… hÆ¡n."}
        actionLabel={mode === "list" ? (canCreate ? "Táº¡o danh má»¥c" : "") : "Quay láº¡i"}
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
                  <p>{item.description || "ChÆ°a cÃ³ mÃ´ táº£ cho danh má»¥c nÃ y."}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Th? t? {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdate && <button type="button" onClick={() => edit(item)}>S?a</button>}
                  {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>?n</button>}
                </div>
              </div>
            </article>
          ))}
          {!items.length && <div className={styles.placeholderBox}>{loading ? "Äang táº£i danh má»¥c..." : "ChÆ°a cÃ³ danh má»¥c."}</div>}
        </div>
      ) : canCreate || canUpdate ? (
        <form className={styles.detailEditor} onSubmit={save}>
            <div className={styles.sectionTitleRow}>
              <h4>{selected ? selected.name : "Danh má»¥c má»›i"}</h4>
              <span>{selected ? "Cáº­p nháº­t collection hiá»ƒn thá»‹ trÃªn website client." : "Táº¡o collection má»›i cho website client."}</span>
            </div>
            <Field label="Ten danh muc" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
            <TextAreaField label="MÃ´ táº£" value={form.description} rows={4} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
            <Field label="Alt hÃ¬nh hero" value={form.heroAlt} onChange={(value) => setForm((current) => ({ ...current, heroAlt: value }))} />
            <SelectField
              label="Danh má»¥c cha"
              value={form.parentId}
              options={items.filter((item) => item.id !== selected?.id).map((item) => ({ value: String(item.id), label: item.name }))}
              placeholder="KhÃ´ng cÃ³"
              allowEmpty
              onChange={(value) => setForm((current) => ({ ...current, parentId: value }))}
            />
            <div className={styles.formGrid}>
              <Field label="Thá»© tá»± hiá»ƒn thá»‹" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
              <SelectField
                label="Tráº¡ng thÃ¡i"
                value={form.status}
                options={CATEGORY_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
              />
            </div>
            <FileField label="áº¢nh danh má»¥c" onChange={(file) => setForm((current) => ({ ...current, image: file }))} />
            <FileField label="áº¢nh hero" onChange={(file) => setForm((current) => ({ ...current, heroImage: file }))} />
            <div className={styles.formActions}>
              <button type="button" className={styles.ghostButton} onClick={backToList}>Hủy</button>
              <button type="submit" className={styles.primaryButton} disabled={loading}>
                {selected ? "LÆ°u danh má»¥c" : "Táº¡o danh má»¥c"}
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
        setMessage("Đã lưu video.");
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
    if (!canDeleteBanner || !window.confirm(`áº¨n banner ${item.title || item.pageKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("banners", item.id);
      setMessage("ÄÃ£ cáº­p nháº­t banner.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeVideo = async (item) => {
    if (!canDeleteVideo || !window.confirm(`áº¨n video ${item.title || item.sectionKey}?`)) return;
    setLoading(true);
    try {
      await contentManagementApi.remove("videos", item.id);
      setMessage("ÄÃ£ cáº­p nháº­t video.");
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
        title={mode === "list" ? "Banner vÃ  video trong má»™t nÆ¡i" : `Media website / ${mode === "create" ? "Táº¡o má»›i" : "Chá»‰nh sá»­a"}`}
        description={mode === "list"
          ? "Quáº£n lÃ½ media website theo hÆ°á»›ng CMS, chia rÃµ tá»«ng loáº¡i ná»™i dung nhÆ°ng khÃ´ng tÃ¡ch rá»i sidebar."
          : "Táº¡o má»›i hoáº·c chá»‰nh sá»­a media trong má»™t mÃ n hÃ¬nh riÃªng, Ä‘á»ƒ Product Manager thao tÃ¡c dá»… hÆ¡n."}
        actionLabel={mode === "list" ? (activeTab === "banners" ? (canCreateBanner ? "Táº¡o banner" : "") : (canCreateVideo ? "Táº¡o video" : "")) : "Quay láº¡i"}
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
                  <h3>{item.title || "Banner chÆ°a Ä‘áº·t tÃªn"}</h3>
                  <p>{PAGE_OPTIONS.find((option) => option.value === item.pageKey)?.label || item.pageKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thá»© tá»± {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateBanner && <button type="button" onClick={() => editBanner(item)}>Sá»­a</button>}
                  {canDeleteBanner && <button type="button" className={styles.ghostDangerButton} onClick={() => removeBanner(item)}>áº¨n</button>}
                </div>
              </div>
            </article>
          ))}
          {!banners.length && <div className={styles.placeholderBox}>{loading ? "Äang táº£i banner..." : "ChÆ°a cÃ³ banner."}</div>}
        </div>
      )}

      {activeTab === "banners" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveBanner}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedBanner ? selectedBanner.title || "Chá»‰nh sá»­a banner" : "Táº¡o banner má»›i"}</h4>
            <span>{selectedBanner ? "Cáº­p nháº­t banner hiá»ƒn thá»‹ trÃªn website client." : "Táº¡o banner má»›i cho website client."}</span>
          </div>
          <SelectField
            label="Trang hien thi"
            value={bannerForm.pageKey}
            options={PAGE_OPTIONS}
            onChange={(value) => setBannerForm((current) => ({ ...current, pageKey: value }))}
          />
          <Field label="TiÃªu Ä‘á»" value={bannerForm.title} onChange={(value) => setBannerForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Subtitle" value={bannerForm.subtitle} rows={3} onChange={(value) => setBannerForm((current) => ({ ...current, subtitle: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA text" value={bannerForm.ctaText} onChange={(value) => setBannerForm((current) => ({ ...current, ctaText: value }))} />
            <Field label="CTA link" value={bannerForm.ctaLink} onChange={(value) => setBannerForm((current) => ({ ...current, ctaLink: value }))} />
          </div>
          <Field label="Alt áº£nh" value={bannerForm.alt} onChange={(value) => setBannerForm((current) => ({ ...current, alt: value }))} />
          <FileField label="áº¢nh desktop" onChange={(file) => setBannerForm((current) => ({ ...current, desktopImage: file }))} />
          <FileField label="áº¢nh mobile" onChange={(file) => setBannerForm((current) => ({ ...current, mobileImage: file }))} />
          <div className={styles.formGrid}>
            <Field label="Báº¯t Ä‘áº§u hiá»ƒn thá»‹" type="date" value={bannerForm.startAt} onChange={(value) => setBannerForm((current) => ({ ...current, startAt: value }))} />
            <Field label="Káº¿t thÃºc hiá»ƒn thá»‹" type="date" value={bannerForm.endAt} onChange={(value) => setBannerForm((current) => ({ ...current, endAt: value }))} />
          </div>
          <div className={styles.formGrid}>
            <Field label="Thá»© tá»± hiá»ƒn thá»‹" type="number" value={bannerForm.sortOrder} onChange={(value) => setBannerForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Tráº¡ng thÃ¡i"
              value={bannerForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setBannerForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedBanner ? "LÆ°u banner" : "Táº¡o banner"}
            </button>
          </div>
        </form>
      )}

      {activeTab === "videos" && mode === "list" && (
        <div className={styles.cardGrid}>
          {videos.map((item) => (
            <article key={item.id} className={styles.mediaCard}>
              <div className={styles.mediaPreview}>
                {item.posterUrl ? <img src={item.posterUrl} alt={item.title || ""} /> : <div className={styles.thumbPlaceholder}>ChÆ°a cÃ³ poster</div>}
              </div>
              <div className={styles.mediaCardBody}>
                <div>
                  <h3>{item.title || "Video chÆ°a Ä‘áº·t tÃªn"}</h3>
                  <p>{VIDEO_SECTION_OPTIONS.find((option) => option.value === item.sectionKey)?.label || item.sectionKey}</p>
                </div>
                <div className={styles.categoryMeta}>
                  <StatusPill value={item.status} />
                  <span>Thá»© tá»± {item.sortOrder || 0}</span>
                </div>
                <div className={styles.rowActions}>
                  {canUpdateVideo && <button type="button" onClick={() => editVideo(item)}>Sá»­a</button>}
                  {canDeleteVideo && <button type="button" className={styles.ghostDangerButton} onClick={() => removeVideo(item)}>áº¨n</button>}
                </div>
              </div>
            </article>
          ))}
          {!videos.length && <div className={styles.placeholderBox}>{loading ? "Äang táº£i video..." : "ChÆ°a cÃ³ video."}</div>}
        </div>
      )}

      {activeTab === "videos" && mode !== "list" && (
        <form className={styles.detailEditor} onSubmit={saveVideo}>
          <div className={styles.sectionTitleRow}>
            <h4>{selectedVideo ? selectedVideo.title || "Chá»‰nh sá»­a video" : "Táº¡o video má»›i"}</h4>
            <span>{selectedVideo ? "Cáº­p nháº­t video hiá»ƒn thá»‹ trÃªn website client." : "Táº¡o video má»›i cho website client."}</span>
          </div>
          <SelectField
            label="Vi tri video"
            value={videoForm.sectionKey}
            options={VIDEO_SECTION_OPTIONS}
            onChange={(value) => setVideoForm((current) => ({ ...current, sectionKey: value }))}
          />
          <Field label="TiÃªu Ä‘á»" value={videoForm.title} onChange={(value) => setVideoForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="MÃ´ táº£" value={videoForm.description} rows={4} onChange={(value) => setVideoForm((current) => ({ ...current, description: value }))} />
          <Field label="Video URL náº¿u khÃ´ng upload file" value={videoForm.videoUrl} onChange={(value) => setVideoForm((current) => ({ ...current, videoUrl: value }))} />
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
            <Field label="Thá»© tá»± hiá»ƒn thá»‹" type="number" value={videoForm.sortOrder} onChange={(value) => setVideoForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Tráº¡ng thÃ¡i"
              value={videoForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setVideoForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {selectedVideo ? "LÆ°u video" : "Táº¡o video"}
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
        kicker="Ná»™i dung trang"
        title={mode === "list" ? "Section cÃ³ sáºµn" : "Ná»™i dung trang / Chá»‰nh sá»­a"}
        description={mode === "list"
          ? "Chá»‰ sá»­a text, CTA vÃ  media cho nhá»¯ng section Ä‘Ã£ Ä‘Æ°á»£c Ä‘á»‹nh nghÄ©a sáºµn, khÃ´ng táº¡o layout má»›i."
          : "Äang chá»‰nh sá»­a má»™t section cÃ³ sáºµn cá»§a website client."}
        actionLabel={mode === "list" ? "" : "Quay láº¡i"}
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
                  <span className={styles.linkLike}>S?a</span>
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
          <Field label="TiÃªu Ä‘á»" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <Field label="Subtitle" value={form.subtitle} onChange={(value) => setForm((current) => ({ ...current, subtitle: value }))} />
          <TextAreaField label="MÃ´ táº£" value={form.description} rows={6} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <div className={styles.formGrid}>
            <Field label="CTA label" value={form.ctaLabel} onChange={(value) => setForm((current) => ({ ...current, ctaLabel: value }))} />
            <Field label="CTA link" value={form.ctaHref} onChange={(value) => setForm((current) => ({ ...current, ctaHref: value }))} />
          </div>
          <Field label="áº¢nh hiá»ƒn thá»‹" value={form.imageUrl} onChange={(value) => setForm((current) => ({ ...current, imageUrl: value }))} />
          <Field label="Video hiá»ƒn thá»‹" value={form.videoUrl} onChange={(value) => setForm((current) => ({ ...current, videoUrl: value }))} />
          <Field label="Poster video" value={form.posterUrl} onChange={(value) => setForm((current) => ({ ...current, posterUrl: value }))} />
          <div className={styles.formGrid}>
            <Field label="Thá»© tá»± hiá»ƒn thá»‹" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Tráº¡ng thÃ¡i"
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
    if (!canDelete || !window.confirm("XÃ³a áº£nh khá»i sáº£n pháº©m?")) return;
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
          <input type="number" placeholder="Thá»© tá»±" value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))} />
          <label className={styles.checkField}>
            <input type="checkbox" checked={Boolean(form.isPrimary)} onChange={(event) => setForm((current) => ({ ...current, isPrimary: event.target.checked }))} />
            áº¢nh chÃ­nh
          </label>
          <button type="submit" className={styles.primaryButton} disabled={!form.image || loading}>Upload</button>
        </form>
      )}

      <div className={styles.mediaGrid}>
        {images.map((image) => (
          <article key={image.id} className={styles.imageCard}>
            {image.imageUrl ? <img src={image.imageUrl} alt={image.alt || ""} /> : <div className={styles.thumbPlaceholder}>ChÆ°a cÃ³ áº£nh</div>}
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
        {!images.length && <div className={styles.placeholderBox}>{loading ? "Äang táº£i bá»™ áº£nh..." : "Sáº£n pháº©m chÆ°a cÃ³ áº£nh."}</div>}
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
        <option value="">Táº¥t cáº£ tráº¡ng thÃ¡i</option>
        {statusOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <button type="button" className={styles.ghostButton} onClick={onRefresh}>Táº£i láº¡i</button>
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
        {(allowEmpty || placeholder) && <option value="">{placeholder || "KhÃ´ng chá»n"}</option>}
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
            <h3>Trang kh?ch h?ng</h3>
            <p>Xem ngay trang client b?n c?nh trong l?c ch?nh s?a n?i dung.</p>
          </div>
          <div className={styles.previewActions}>
            <button type="button" className={styles.ghostButton} onClick={onRefresh}>Táº£i láº¡i</button>
            <a className={styles.primaryButton} href={previewSrc} target="_blank" rel="noreferrer">M? ri?ng</a>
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
          <span>?ang xem</span>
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


"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getDashboardPathForRole } from "@/components/dashboard/roleAccess";
import { useAuth } from "@/components/login/AuthContext";
import { productManagerApi } from "../../api/productManagerApi";
import SideNav from "../../layout/SideNav";
import TopNav from "../../layout/TopNav";
import styles from "./OverviewPage.module.css";

const ALLOWED_ROLES = new Set(["ADMIN", "SYSTEM_ADMIN", "PRODUCT_MANAGER"]);

const resourceConfig = {
  categories: {
    title: "Categories",
    resource: "categories",
    columns: ["name", "slug", "status", "sortOrder"],
    fields: [
      ["name", "Name"],
      ["slug", "Slug"],
      ["description", "Description", "textarea"],
      ["sortOrder", "Sort order", "number"],
      ["status", "Status", "select", ["PUBLISHED", "DRAFT", "ARCHIVED"]],
    ],
    empty: { name: "", slug: "", description: "", sortOrder: 0, status: "PUBLISHED" },
  },
  products: {
    title: "Products",
    resource: "products",
    columns: ["name", "slug", "displayStatus", "priceOnline", "isFeatured"],
    fields: [
      ["name", "Name"],
      ["slug", "Slug"],
      ["shortDescription", "Short description", "textarea"],
      ["description", "Detail description", "textarea"],
      ["categoryId", "Category ID", "number"],
      ["priceOnline", "Online price", "number"],
      ["pricePos", "POS price", "number"],
      ["displayStatus", "Display status", "select", ["ACTIVE", "INACTIVE", "OUT_OF_STOCK"]],
      ["isFeatured", "Featured", "checkbox"],
      ["sortOrder", "Sort order", "number"],
    ],
    empty: {
      name: "",
      slug: "",
      shortDescription: "",
      description: "",
      categoryId: "",
      priceOnline: 0,
      pricePos: 0,
      displayStatus: "ACTIVE",
      isFeatured: false,
      sortOrder: 0,
    },
  },
  banners: {
    title: "Banners",
    resource: "banners",
    columns: ["title", "pageKey", "status", "sortOrder"],
    fields: [
      ["pageKey", "Page", "select", ["home", "product", "introduce", "promotion"]],
      ["title", "Title"],
      ["subtitle", "Subtitle", "textarea"],
      ["ctaText", "CTA text"],
      ["ctaLink", "CTA link"],
      ["status", "Status", "select", ["ACTIVE", "INACTIVE"]],
      ["sortOrder", "Sort order", "number"],
    ],
    empty: { pageKey: "home", title: "", subtitle: "", ctaText: "", ctaLink: "", status: "ACTIVE", sortOrder: 0 },
  },
  videos: {
    title: "Videos",
    resource: "videos",
    columns: ["title", "sectionKey", "status", "sortOrder"],
    fields: [
      ["sectionKey", "Section key", "select", ["hero", "product-intro", "brand-story", "home.hero", "home.brand_video"]],
      ["pageKey", "Page key"],
      ["title", "Title"],
      ["description", "Description", "textarea"],
      ["videoUrl", "External video URL"],
      ["posterUrl", "Poster URL"],
      ["autoplay", "Autoplay", "checkbox"],
      ["muted", "Muted", "checkbox"],
      ["loop", "Loop", "checkbox"],
      ["status", "Status", "select", ["ACTIVE", "INACTIVE"]],
      ["sortOrder", "Sort order", "number"],
    ],
    empty: {
      sectionKey: "home.hero",
      pageKey: "home",
      title: "",
      description: "",
      videoUrl: "",
      posterUrl: "",
      autoplay: false,
      muted: true,
      loop: false,
      status: "ACTIVE",
      sortOrder: 0,
    },
  },
};

const sectionKeys = [
  "home.hero",
  "home.featured_products",
  "home.brand_video",
  "introduce.hero",
  "introduce.story",
  "products.banner",
];

export default function OverviewPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("overview");

  const title = activeSection === "overview" ? "Product Manager" : resourceConfig[activeSection]?.title || "Page Sections";
  
  useEffect(() => {
    const targetPath = getDashboardPathForRole(user?.role);
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user?.role]);

  if (!user) return null;

  if (!ALLOWED_ROLES.has(user.role)) {
    return <AccessDenied user={user} onLogout={logout} />;
  }

  return (
    <div className={styles.dashboardLayout}>
      <SideNav activeLabel={activeSection} onSelect={setActiveSection} onLogout={logout} user={user} />

      <div className={styles.mainArea}>
        <TopNav title={title} />
        <main className={styles.dashboardCanvas}>
          {activeSection === "overview" && <OverviewHome setActiveSection={setActiveSection} />}
          {resourceConfig[activeSection] && <ResourcePanel config={resourceConfig[activeSection]} />}
          {activeSection === "sections" && <PageSectionsPanel />}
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
        <h1>Không có quyền Product Manager</h1>
        <p>
          Tài khoản {user.email || user.fullName || "hiện tại"} có role {user.role || "không xác định"}.
          Module này chỉ dành cho ADMIN hoặc PRODUCT_MANAGER.
        </p>
        <button type="button" onClick={onLogout}>Đăng xuất</button>
      </section>
    </main>
  );
}

function OverviewHome({ setActiveSection }) {
  const cards = [
    ["products", "Products", "Names, descriptions, prices, visibility"],
    ["categories", "Categories", "Collection metadata and hero media"],
    ["banners", "Banners", "Homepage and page-level CTAs"],
    ["videos", "Videos", "Hero, product intro, brand story media"],
    ["sections", "Page Sections", "Fixed client section text and media"],
  ];

  return (
    <section className={styles.overview}>
      <div className={styles.overviewHeader}>
        <div>
          <span className={styles.kicker}>Content operations</span>
          <h2>Website content, without touching code</h2>
          <p>Product Managers can maintain client-facing data while inventory, orders, payments, roles, and layouts stay protected.</p>
        </div>
      </div>
      <div className={styles.summaryGrid}>
        {cards.map(([key, label, text]) => (
          <button key={key} className={styles.summaryCard} onClick={() => setActiveSection(key)}>
            <span>{label}</span>
            <p>{text}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

function ResourcePanel({ config }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(config.empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await productManagerApi.list(config.resource, { search: query, status, limit: 50 });
      setItems(data.items || data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [config.resource, query, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const edit = (item) => {
    setSelected(item);
    setForm({ ...config.empty, ...item });
  };

  const reset = () => {
    setSelected(null);
    setForm(config.empty);
  };

  const save = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (selected?.id) {
        await productManagerApi.update(config.resource, selected.id, form);
      } else {
        await productManagerApi.create(config.resource, form);
      }
      reset();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Archive ${item.name || item.title || item.slug}?`)) return;
    setLoading(true);
    try {
      await productManagerApi.remove(config.resource, item.id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <div className={styles.toolbar}>
        <input placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
          <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="DRAFT">DRAFT</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
        <button onClick={load} disabled={loading}>Refresh</button>
        <button onClick={reset}>New</button>
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}

      <div className={styles.workGrid}>
        <DataTable config={config} items={items} onEdit={edit} onRemove={remove} loading={loading} />
        <EditForm config={config} form={form} setForm={setForm} selected={selected} onSave={save} loading={loading} />
      </div>
    </section>
  );
}

function DataTable({ config, items, onEdit, onRemove, loading }) {
  return (
    <div className={styles.tableWrap}>
      <table>
        <thead>
          <tr>
            {config.columns.map((column) => <th key={column}>{column}</th>)}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {config.columns.map((column) => <td key={column}>{formatValue(item[column])}</td>)}
              <td>
                <button onClick={() => onEdit(item)}>Edit</button>
                <button onClick={() => onRemove(item)}>Archive</button>
              </td>
            </tr>
          ))}
          {!items.length && (
            <tr>
              <td colSpan={config.columns.length + 1}>{loading ? "Loading..." : "No items yet"}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function EditForm({ config, form, setForm, selected, onSave, loading }) {
  return (
    <form className={styles.editor} onSubmit={onSave}>
      <div>
        <h3>{selected ? "Edit item" : "Create item"}</h3>
        <p>Only website-facing fields are available here.</p>
      </div>
      {config.fields.map(([name, label, type = "text", options]) => (
        <Field key={name} name={name} label={label} type={type} options={options} value={form[name]} onChange={(value) => setForm((current) => ({ ...current, [name]: value }))} />
      ))}
      <button type="submit" disabled={loading}>{selected ? "Save changes" : "Create"}</button>
    </form>
  );
}

function Field({ name, label, type, options, value, onChange }) {
  if (type === "textarea") {
    return (
      <label className={styles.field}>
        {label}
        <textarea value={value || ""} onChange={(event) => onChange(event.target.value)} rows={3} />
      </label>
    );
  }

  if (type === "select") {
    return (
      <label className={styles.field}>
        {label}
        <select value={value || ""} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    );
  }

  if (type === "checkbox") {
    return (
      <label className={styles.checkField}>
        <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
    );
  }

  return (
    <label className={styles.field}>
      {label}
      <input type={type} value={value ?? ""} onChange={(event) => onChange(type === "number" ? Number(event.target.value) : event.target.value)} />
    </label>
  );
}

function PageSectionsPanel() {
  const [key, setKey] = useState(sectionKeys[0]);
  const [form, setForm] = useState({ title: "", subtitle: "", description: "", ctaLabel: "", ctaHref: "", imageUrl: "", videoUrl: "", posterUrl: "", status: "ACTIVE", sortOrder: 0 });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setMessage("");
    setError("");
    try {
      const data = await productManagerApi.get("page-sections", key);
      setForm((current) => ({ ...current, ...data }));
    } catch (err) {
      setError(err.message);
    }
  }, [key]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const save = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await productManagerApi.updateSection(key, form);
      setMessage("Section saved");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className={styles.panel}>
      <div className={styles.toolbar}>
        <select value={key} onChange={(event) => setKey(event.target.value)}>
          {sectionKeys.map((sectionKey) => <option key={sectionKey} value={sectionKey}>{sectionKey}</option>)}
        </select>
        <button onClick={load}>Refresh</button>
      </div>
      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}
      <form className={styles.sectionEditor} onSubmit={save}>
        {[
          ["title", "Title"],
          ["subtitle", "Subtitle"],
          ["description", "Description", "textarea"],
          ["ctaLabel", "CTA label"],
          ["ctaHref", "CTA href"],
          ["imageUrl", "Image URL"],
          ["videoUrl", "Video URL"],
          ["posterUrl", "Poster URL"],
          ["sortOrder", "Sort order", "number"],
        ].map(([name, label, type = "text"]) => (
          <Field key={name} name={name} label={label} type={type} value={form[name]} onChange={(value) => setForm((current) => ({ ...current, [name]: value }))} />
        ))}
        <Field name="status" label="Status" type="select" options={["ACTIVE", "INACTIVE"]} value={form.status} onChange={(value) => setForm((current) => ({ ...current, status: value }))} />
        <button type="submit">Save section</button>
      </form>
    </section>
  );
}

function formatValue(value) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}

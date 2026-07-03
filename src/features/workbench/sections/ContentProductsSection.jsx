"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CMS_TABLE_PAGE_SIZE,
  Field,
  FilterBar,
  formatFeatureLines,
  formatMoney,
  formatSpecificationLines,
  normalizeItems,
  PaginationControls,
  PanelHeader,
  parseFeatureLines,
  parseSpecificationLines,
  PRODUCT_EMPTY,
  PRODUCT_STATUS_OPTIONS,
  ProductImagesManager,
  ProductVariantsManager,
  SelectField,
  slugify,
  StatusPill,
  styles,
  TextAreaField,
  contentApi,
  hasPermission,
} from "./contentSectionShared";

export default function ContentProductsSection({ user, onPreviewChange, refreshToken, setActiveId }) {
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
        contentApi.list("products", { limit: 100, search: query, status, includeDeleted }),
        contentApi.list("categories", { limit: 100 }),
      ]);
      const visibleItems = normalizeItems(productsData).filter((item) => (
        !item.deletedAt
        && String(item.status || "").toUpperCase() !== "DISCONTINUED"
        && String(item.displayStatus || "").toUpperCase() !== "INACTIVE"
      ));
      setItems(visibleItems);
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
        await contentApi.update("products", selected.id, payload);
        setMessage("Đã lưu thay đổi sản phẩm.");
      } else {
        await contentApi.create("products", payload);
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
    if (!canDelete || !window.confirm(`Ngừng kinh doanh sản phẩm ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await contentApi.update("products", item.id, {
        status: "DISCONTINUED",
        displayStatus: "INACTIVE",
      });
      setMessage("Đã chuyển sản phẩm sang danh sách ẩn.");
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
        title="Danh sách sản phẩm"
        description="Quản lý sản phẩm đang hiển thị. Sản phẩm ngừng bán sẽ chuyển qua trang Sản phẩm ẩn."
        actions={(
          <>
            <button type="button" className={styles.secondaryActionButton} onClick={() => setActiveId?.("hiddenProducts")}>
              Sản phẩm ẩn
            </button>
            {canCreate ? <button type="button" className={styles.secondaryActionButton} onClick={openCreate}>Tạo sản phẩm</button> : null}
          </>
        )}
      />
      <FilterBar
        query={query}
        setQuery={(value) => { setQuery(value); setPage(1); }}
        status={status}
        setStatus={(value) => { setStatus(value); setPage(1); }}
        statusOptions={PRODUCT_STATUS_OPTIONS}
        onRefresh={load}
      />
      <div className={styles.filterBar}>
        <label className={styles.checkField}>
          <input type="checkbox" checked={includeDeleted} onChange={(event) => setIncludeDeleted(event.target.checked)} />
          Nạp cả sản phẩm ẩn/xóa mềm để đối chiếu
        </label>
      </div>
      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>SKU / Brand</th>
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
                      <span>{item.brand || "Chưa gắn thương hiệu"}</span>
                    </div>
                  </div>
                </td>
                <td>{item.category?.name || "-"}</td>
                <td>{formatMoney(item.priceOnline)}</td>
                <td><StatusPill value={item.displayStatus} /></td>
                <td>{item.isFeatured ? "Có" : "Không"}</td>
                <td>{item.sortOrder || 0}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>Sửa</button>}
                    {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>Ngừng bán</button>}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={8} className={styles.emptyRow}>{loading ? "Đang tải dữ liệu..." : "Chưa có sản phẩm."}</td></tr>}
          </tbody>
        </table>
        <PaginationControls page={safePage} totalPages={totalPages} totalItems={items.length} pageSize={CMS_TABLE_PAGE_SIZE} onPageChange={setPage} />
      </div>
      {isDrawerOpen && (
        <div className={styles.drawerOverlay} role="presentation" onClick={closeDrawer}>
          <aside className={styles.drawer} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.kicker}>{selected ? "Chỉnh sửa sản phẩm" : "Sản phẩm mới"}</span>
                <h3>{selected?.name || "Thông tin sản phẩm"}</h3>
                <p>Bộ form này bao phủ thông tin, giá, thuộc tính, thông số kỹ thuật, thương hiệu, bộ ảnh và SKU biến thể.</p>
              </div>
              <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
            </div>
            <form className={styles.drawerBody} onSubmit={save}>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>Thông tin cơ bản</h4></div>
                <div className={styles.formGrid}>
                  <Field label="Tên sản phẩm" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
                  <Field label="SKU chính" value={form.sku} onChange={(value) => setForm((current) => ({ ...current, sku: value }))} />
                  <Field label="Thương hiệu" value={form.brand} onChange={(value) => setForm((current) => ({ ...current, brand: value }))} />
                  <Field label="Badge / nhãn KM" value={form.badge} onChange={(value) => setForm((current) => ({ ...current, badge: value }))} />
                  <SelectField label="Danh mục" value={form.categoryId} required options={categories.map((item) => ({ value: String(item.id), label: item.name }))} placeholder="Chọn danh mục" onChange={(value) => setForm((current) => ({ ...current, categoryId: value }))} />
                  <Field label="Bảo hành (tháng)" type="number" value={form.warrantyMonths} onChange={(value) => setForm((current) => ({ ...current, warrantyMonths: value }))} />
                  <TextAreaField label="Mô tả ngắn" value={form.shortDescription} onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))} rows={3} />
                  <TextAreaField label="Mô tả chi tiết" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} rows={7} />
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>Giá và hiển thị</h4></div>
                <div className={styles.formGrid}>
                  <Field label="Giá online / khuyến mại" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Giá POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField label="Trạng thái hiển thị" value={form.displayStatus} options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: value }))} onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))} />
                  <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
                  <Field label="Meta title" value={form.metaTitle} onChange={(value) => setForm((current) => ({ ...current, metaTitle: value }))} />
                  <TextAreaField label="Meta description" value={form.metaDescription} onChange={(value) => setForm((current) => ({ ...current, metaDescription: value }))} rows={3} />
                </div>
                <label className={styles.checkField}><input type="checkbox" checked={Boolean(form.isFeatured)} onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))} />Đánh dấu sản phẩm nổi bật</label>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>Thuộc tính và thông số</h4><span>Thuộc tính mỗi dòng một giá trị. Thông số nên theo format Tên: Giá trị.</span></div>
                <div className={styles.formGrid}>
                  <TextAreaField label="Thuộc tính sản phẩm" value={form.featuresText} onChange={(value) => setForm((current) => ({ ...current, featuresText: value }))} rows={6} />
                  <TextAreaField label="Thông số kỹ thuật" value={form.specificationsText} onChange={(value) => setForm((current) => ({ ...current, specificationsText: value }))} rows={6} />
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>SKU / biến thể</h4><span>{selected?.id ? "Quản lý màu sắc, SKU, giá và trạng thái của từng biến thể." : "Lưu sản phẩm trước để thêm biến thể."}</span></div>
                {selected?.id ? <ProductVariantsManager productId={selected.id} canEdit={canUpdate} /> : <div className={styles.placeholderBox}>Biến thể sẽ khả dụng sau khi sản phẩm được tạo.</div>}
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>Bộ ảnh sản phẩm</h4><span>{selected?.id ? "Upload, xóa, sắp xếp và đổi ảnh chính tại đây." : "Lưu sản phẩm trước để thêm ảnh."}</span></div>
                {selected?.id ? <ProductImagesManager productId={selected.id} canEdit={hasPermission(user, "product_image.create") || hasPermission(user, "product_image.update") || hasPermission(user, "product_image.delete")} /> : <div className={styles.placeholderBox}>Thông tin ảnh sẽ hiện sau khi sản phẩm được tạo.</div>}
              </section>
              <div className={styles.stickyActions}>
                <button type="button" className={styles.ghostButton} onClick={closeDrawer}>Hủy</button>
                <button type="submit" className={styles.primaryButton} disabled={loading}>{selected ? "Lưu thay đổi" : "Tạo sản phẩm"}</button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

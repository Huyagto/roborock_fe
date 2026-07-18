"use client";

import Image from "next/image";
import {
  Field,
  FilterBar,
  getContentStatusLabel,
  PaginationControls,
  PanelHeader,
  SelectField,
  StatusPill,
  TextAreaField,
} from "./components/ContentFormFields";
import { formatMoney } from "./model/contentModel";
import { CMS_TABLE_PAGE_SIZE, PRODUCT_STATUS_OPTIONS } from "./model/contentConfig";
import { hasPermission } from "@/shared/lib/access";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import { ProductImagesManager, ProductVariantsManager } from "./ContentProductManagers";
import useContentProducts from "./hooks/useContentProducts";

export default function ContentProductsSection({ user, onPreviewChange, setActiveId }) {
  const {
    canCreate, canDelete, canUpdate, categories, closeDrawer, error, form, includeDeleted,
    isDrawerOpen, items, load, loading, message, openCreate, openEdit, pagedItems,
    query, remove, safePage, save, selected, setForm, setIncludeDeleted, setPage,
    setQuery, setStatus, status, totalPages,
  } = useContentProducts({ user, onPreviewChange });
  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Quản lý danh mục"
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
          Hiển thị cả sản phẩm đã ẩn
        </label>
      </div>
      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}
      <div className={`${styles.tableCard} ${styles.productTableCard}`}>
        <table className={`${styles.table} ${styles.productTable}`}>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>SKU / Brand</th>
              <th>Danh mục</th>
              <th>Giá online</th>
              <th>Hiển thị</th>
              <th>Nổi bật</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className={styles.nameCell}>
                    {item.thumbnail ? <Image className={styles.thumb} src={item.thumbnail} alt={item.name} width={56} height={56} sizes="56px" /> : <div className={styles.thumbPlaceholder}>No image</div>}
                    <div>
                      <strong>{item.name}</strong>
                    </div>
                  </div>
                </td>
                <td>
                  <div className={styles.productMetaCell}>
                    <strong>{item.sku || "-"}</strong>
                    <span>{item.brand || "Chưa gắn thương hiệu"}</span>
                  </div>
                </td>
                <td>{item.category?.name || "-"}</td>
                <td>{formatMoney(item.priceOnline)}</td>
                <td><StatusPill value={item.displayStatus} /></td>
                <td>{item.isFeatured ? "Có" : "Không"}</td>
                <td>
                  <div className={styles.rowActions}>
                    {canUpdate && <button type="button" onClick={() => openEdit(item)}>Sửa</button>}
                    {canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => remove(item)}>Ngừng bán</button>}
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={7} className={styles.emptyRow}>{loading ? "Đang tải dữ liệu..." : "Chưa có sản phẩm."}</td></tr>}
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
                  <Field label="Bảo hành (tháng)" type="number" min="0" max="120" required value={form.warrantyMonths} onChange={(value) => setForm((current) => ({ ...current, warrantyMonths: value }))} />
                  <TextAreaField label="Mô tả ngắn" value={form.shortDescription} onChange={(value) => setForm((current) => ({ ...current, shortDescription: value }))} rows={3} />
                  <TextAreaField label="Mô tả chi tiết" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} rows={7} />
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionTitleRow}><h4>Giá và hiển thị</h4></div>
                <div className={styles.formGrid}>
                  <Field label="Giá online / khuyến mại" type="number" value={form.priceOnline} required onChange={(value) => setForm((current) => ({ ...current, priceOnline: value }))} />
                  <Field label="Giá POS" type="number" value={form.pricePos} onChange={(value) => setForm((current) => ({ ...current, pricePos: value }))} />
                  <SelectField label="Trạng thái hiển thị" value={form.displayStatus} options={PRODUCT_STATUS_OPTIONS.map((value) => ({ value, label: getContentStatusLabel(value) }))} onChange={(value) => setForm((current) => ({ ...current, displayStatus: value }))} />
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
              <details className={styles.formSection}>
                <summary className={styles.sectionTitleRow}><h4>SKU / biến thể</h4><span>{selected?.id ? "Mở để quản lý SKU và giá từng biến thể." : "Lưu sản phẩm trước để thêm biến thể."}</span></summary>
                {selected?.id ? <ProductVariantsManager productId={selected.id} canEdit={canUpdate} /> : <div className={styles.placeholderBox}>Biến thể sẽ khả dụng sau khi sản phẩm được tạo.</div>}
              </details>
              <details className={styles.formSection}>
                <summary className={styles.sectionTitleRow}><h4>Bộ ảnh sản phẩm</h4><span>{selected?.id ? "Mở để quản lý ảnh và ảnh đại diện." : "Lưu sản phẩm trước để thêm ảnh."}</span></summary>
                {selected?.id ? <ProductImagesManager productId={selected.id} canEdit={hasPermission(user, "product_image.create") || hasPermission(user, "product_image.update") || hasPermission(user, "product_image.delete")} /> : <div className={styles.placeholderBox}>Thông tin ảnh sẽ hiện sau khi sản phẩm được tạo.</div>}
              </details>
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

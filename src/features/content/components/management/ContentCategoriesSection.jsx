"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Field,
  FileField,
  getContentStatusLabel,
  PanelHeader,
  SelectField,
  StatusPill,
  TextAreaField,
} from "../../ui/management/ContentFormFields";
import {
  buildCategoryForm,
  normalizeItems,
  slugify,
} from "../../logic/management/model/contentModel";
import { CATEGORY_EMPTY, CATEGORY_STATUS_OPTIONS } from "../../logic/management/model/contentConfig";
import useDeferredRefresh from "../../logic/management/hooks/useDeferredRefresh";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import { hasPermission } from "@/shared/lib/access";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { contentCategorySchema } from "../../logic/management/validation/contentSchemas";

export default function ContentCategoriesSection({ user, onPreviewChange, refreshToken }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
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
      const data = await contentApi.list("categories", { limit: 100 });
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshList = useCallback(() => load(), [load]);

  useDeferredRefresh(refreshList, refreshToken);

  const edit = (item) => {
    setSelected(item);
    setForm(buildCategoryForm(item));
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
    const validation = contentCategorySchema.safeParse(form);
    if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu danh mục không hợp lệ.");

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
        await contentApi.updateWithMedia("categories", selected.id, body);
        setMessage("Đã lưu danh mục.");
      } else {
        await contentApi.createWithMedia("categories", body);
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
    setError("");
    setMessage("");

    try {
      await contentApi.remove("categories", item.id);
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
        description={
          mode === "list"
            ? "Cập nhật hình đại diện, hình hero và thứ tự danh mục ngay trong workbench chung."
            : "Form chỉnh sửa dùng cùng cấu trúc panel của workbench để Product Manager thao tác gọn hơn."
        }
        actionLabel={mode === "list" ? (canCreate ? "Tạo danh mục" : "") : "Quay lại"}
        onAction={mode === "list" ? openCreate : backToList}
      />

      {error ? <div className={styles.errorBox}>{error}</div> : null}
      {message ? <div className={styles.successBox}>{message}</div> : null}

      {mode === "list" ? (
        <div className={styles.listCards}>
          {items.map((item) => (
            <article key={item.id} className={styles.customerCard}>
              <div className={styles.productInspectorVisual}>
                {item.heroImageUrl || item.imageUrl ? (
                  <Image src={item.heroImageUrl || item.imageUrl} alt={item.name} width={560} height={320} sizes="(max-width: 768px) 100vw, 560px" />
                ) : (
                  <span>Chưa có ảnh</span>
                )}
              </div>
              <div className={styles.stack}>
                <div className={styles.stack}>
                  <strong>{item.name}</strong>
                  <span>{item.description || "Chưa có mô tả cho danh mục này."}</span>
                </div>
                <div className={styles.ticketMeta}>
                  <StatusPill value={item.status} />
                  <span>Thứ tự {item.sortOrder || 0}</span>
                </div>
                <div className={styles.inlineActions}>
                  {canUpdate ? <button type="button" onClick={() => edit(item)}>Sửa</button> : null}
                  {canDelete ? <button type="button" onClick={() => remove(item)}>Ẩn</button> : null}
                </div>
              </div>
            </article>
          ))}
          {!items.length ? <div className={styles.emptyBox}>{loading ? "Đang tải danh mục..." : "Chưa có danh mục."}</div> : null}
        </div>
      ) : canCreate || canUpdate ? (
        <form className={styles.panel} onSubmit={save}>
          <div className={styles.panelHeader}>
            <div>
              <h2>{selected ? selected.name : "Danh mục mới"}</h2>
              <p>{selected ? "Cập nhật collection hiển thị trên website client." : "Tạo collection mới cho website client."}</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <Field label="Tên danh mục" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
            <Field label="Alt hình hero" value={form.heroAlt} onChange={(value) => setForm((current) => ({ ...current, heroAlt: value }))} />
            <TextAreaField label="Mô tả" value={form.description} rows={4} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
            <SelectField
              label="Danh mục cha"
              value={form.parentId}
              options={items.filter((item) => item.id !== selected?.id).map((item) => ({ value: String(item.id), label: item.name }))}
              placeholder="Không có"
              allowEmpty
              onChange={(value) => setForm((current) => ({ ...current, parentId: value }))}
            />
            <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={form.status}
              options={CATEGORY_STATUS_OPTIONS.map((value) => ({ value, label: getContentStatusLabel(value) }))}
              onChange={(value) => setForm((current) => ({ ...current, status: value }))}
            />
            <FileField label="Ảnh danh mục" onChange={(file) => setForm((current) => ({ ...current, image: file }))} />
            <FileField label="Ảnh hero" onChange={(file) => setForm((current) => ({ ...current, heroImage: file }))} />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.secondaryActionButton} onClick={backToList}>
              Hủy
            </button>
            <button type="submit" disabled={loading}>
              {selected ? "Lưu danh mục" : "Tạo danh mục"}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

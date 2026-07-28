"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { Field, SelectField, StatusPill } from "./ContentFormFields";
import { productVariantSchema } from "../../logic/management/validation/contentSchemas";
import useDeferredRefresh from "../../logic/management/hooks/useDeferredRefresh";
import { formatMoney, normalizeItems } from "../../logic/management/model/contentModel";
import { mediaFileSchema } from "@/shared/validation/schemas";

const EMPTY_FORM = {
  id: "",
  name: "",
  sku: "",
  colorName: "",
  colorHex: "#111827",
  thumbnail: "",
  priceOnline: "",
  pricePos: "",
  sortOrder: "0",
  status: "ACTIVE",
};

function toForm(item = {}) {
  return {
    id: item.id || "",
    name: item.name || "",
    sku: item.sku || "",
    colorName: item.colorName || "",
    colorHex: item.colorHex || "#111827",
    thumbnail: item.thumbnail || "",
    priceOnline: item.priceOnline == null ? "" : String(item.priceOnline),
    pricePos: item.pricePos == null ? "" : String(item.pricePos),
    sortOrder: String(item.sortOrder ?? 0),
    status: item.status || "ACTIVE",
  };
}

export default function ProductVariantsManager({ productId, canEdit, onChange }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const imagePreview = useMemo(() => imageFile ? URL.createObjectURL(imageFile) : form.thumbnail, [imageFile, form.thumbnail]);

  useEffect(() => {
    return () => {
      if (imageFile && imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imageFile, imagePreview]);

  const loadItems = useCallback(async () => {
    if (!productId) return;
    setError("");
    try {
      const data = await contentApi.listProductVariants(productId);
      setItems(normalizeItems(data));
    } catch (err) {
      setError(err.message || "Không tải được biến thể.");
    }
  }, [productId]);

  useDeferredRefresh(loadItems);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setImageFile(null);
  }

  function handleImageChange(file) {
    if (!file) {
      setImageFile(null);
      return;
    }
    const validation = mediaFileSchema.refine((value) => value.type.startsWith("image/"), "Chỉ chấp nhận tệp ảnh.").safeParse(file);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Tệp ảnh không hợp lệ.");
      return;
    }
    setError("");
    setImageFile(file);
  }

  async function handleSubmit() {
    if (!canEdit || !productId || busy) return;
    const validation = productVariantSchema.safeParse(form);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Dữ liệu biến thể không hợp lệ.");
      return;
    }
    if (!imageFile && !form.thumbnail) {
      setError("Vui lòng chọn ảnh biến thể.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      colorName: form.colorName.trim(),
      colorHex: form.colorHex.trim(),
      priceOnline: Number(form.priceOnline),
      ...(form.pricePos !== "" ? { pricePos: Number(form.pricePos) } : {}),
      sortOrder: Number(form.sortOrder || 0),
      status: form.status,
    };
    const body = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== null && value !== undefined) body.append(key, String(value));
    });
    if (imageFile) body.append("thumbnail", imageFile);

    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (form.id) {
        await contentApi.updateProductVariant(form.id, body);
        setMessage("Đã cập nhật biến thể.");
      } else {
        await contentApi.createProductVariant(productId, body);
        setMessage("Đã tạo biến thể.");
      }
      resetForm();
      await loadItems();
      await onChange?.();
    } catch (err) {
      setError(err.message || "Không lưu được biến thể.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(variantId) {
    if (!canEdit || busy || !window.confirm("Xóa biến thể này?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await contentApi.removeProductVariant(variantId);
      setMessage("Đã xóa biến thể.");
      if (form.id === variantId) resetForm();
      await loadItems();
      await onChange?.();
    } catch (err) {
      setError(err.message || "Không xóa được biến thể.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${styles.panel} ${styles.variantManager}`}>
      <h3>Biến thể sản phẩm</h3>
      {message ? <p className={styles.successBox}>{message}</p> : null}
      {error ? <p className={styles.errorBox}>{error}</p> : null}

      <div className={styles.variantFormGrid}>
        <Field label="Tên biến thể" value={form.name} required disabled={busy || !canEdit} onChange={(value) => updateForm("name", value)} />
        <Field label="SKU" value={form.sku} required disabled={busy || !canEdit} onChange={(value) => updateForm("sku", value)} />
        <Field label="Tên màu" value={form.colorName} placeholder="Ví dụ: Trắng" disabled={busy || !canEdit} onChange={(value) => updateForm("colorName", value)} />
        <Field label="Màu hiển thị">
          <div className={styles.variantColorControl}>
            <input type="color" aria-label="Chọn màu biến thể" value={form.colorHex} disabled={busy || !canEdit} onChange={(event) => updateForm("colorHex", event.target.value)} />
            <input className={styles.input} value={form.colorHex} disabled={busy || !canEdit} onChange={(event) => updateForm("colorHex", event.target.value)} />
          </div>
        </Field>
        <Field label="Giá online" type="number" min="0" required value={form.priceOnline} disabled={busy || !canEdit} onChange={(value) => updateForm("priceOnline", value)} />
        <Field label="Giá POS" type="number" min="0" value={form.pricePos} disabled={busy || !canEdit} onChange={(value) => updateForm("pricePos", value)} />
        <Field label="Ảnh biến thể">
          <div className={styles.variantImageControl}>
            {imagePreview ? <Image className={styles.variantImagePreview} src={imagePreview} alt="Ảnh biến thể" width={96} height={72} sizes="96px" unoptimized={Boolean(imageFile)} /> : <div className={styles.variantImagePlaceholder}>Chưa có ảnh</div>}
            <input className={styles.input} type="file" accept="image/*" disabled={busy || !canEdit} onChange={(event) => handleImageChange(event.target.files?.[0] || null)} />
          </div>
        </Field>
        <Field label="Thứ tự hiển thị" type="number" min="0" value={form.sortOrder} disabled={busy || !canEdit} onChange={(value) => updateForm("sortOrder", value)} />
        <SelectField label="Trạng thái" value={form.status} disabled={busy || !canEdit} options={[{ value: "ACTIVE", label: "Đang hoạt động" }, { value: "INACTIVE", label: "Tạm ẩn" }]} onChange={(value) => updateForm("status", value)} />
      </div>

      <div className={styles.variantFormActions}>
        {form.id ? <button type="button" className={styles.ghostButton} onClick={resetForm} disabled={busy}>Hủy sửa</button> : null}
        <button type="button" className={styles.primaryButton} onClick={handleSubmit} disabled={!canEdit || busy}>{busy ? "Đang lưu..." : form.id ? "Cập nhật" : "Thêm biến thể"}</button>
      </div>

      <div className={styles.customerCardList}>
        {!items.length ? <div className={styles.placeholderBox}>Sản phẩm chưa có biến thể.</div> : null}
        {items.map((item) => (
          <article key={item.id} className={`${styles.customerCard} ${styles.variantCard}`}>
            <span className={styles.variantSwatch} style={{ backgroundColor: item.colorHex || "#e2e8f0" }} aria-hidden="true" />
            <div className={styles.variantCardContent}>
              <div className={styles.variantCardTitle}>
                <strong>{item.name || "Biến thể chưa đặt tên"}</strong>
                <StatusPill status={item.status} />
              </div>
              <span>SKU: {item.sku || "Chưa có"}{item.colorName ? ` | Màu: ${item.colorName}` : ""}</span>
              <span>Online: {formatMoney(item.priceOnline)}đ | POS: {item.pricePos == null ? "Chưa đặt" : `${formatMoney(item.pricePos)}đ`}</span>
            </div>
            <div className={styles.inlineActions}>
              <button type="button" onClick={() => { setForm(toForm(item)); setImageFile(null); }} disabled={!canEdit || busy}>Sửa</button>
              <button type="button" onClick={() => handleRemove(item.id)} disabled={!canEdit || busy}>Xóa</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

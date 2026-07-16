"use client";

import { useCallback, useState } from "react";
import { contentApi } from "@/features/workbench/api/contentApi";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import { formatMoney, normalizeItems } from "./model/contentModel";
import useDeferredRefresh from "./hooks/useDeferredRefresh";
import { productVariantSchema } from "./contentSchemas";
import { mediaFileSchema } from "@/shared/validation/schemas";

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

  async function handleSubmit() {
    if (!canEdit || !productId) return;
    const validation = productVariantSchema.safeParse(form);
    if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu biến thể không hợp lệ.");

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
      <div className={styles.inlineForm}>
        <input className={styles.input} placeholder="Tên biến thể" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
        <input className={styles.input} placeholder="SKU" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
        <input className={styles.input} placeholder="Giá" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
        <input className={styles.input} placeholder="Tồn kho" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} />
        <button type="button" onClick={handleSubmit} disabled={!canEdit}>{form.id ? "Cập nhật" : "Thêm"}</button>
      </div>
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
    const validation = mediaFileSchema.safeParse(file);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Tệp ảnh không hợp lệ."); event.target.value = ""; return; }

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


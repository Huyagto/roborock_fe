"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { normalizeItems } from "../../logic/management/model/contentModel";
import useDeferredRefresh from "../../logic/management/hooks/useDeferredRefresh";
import { mediaFileSchema } from "@/shared/validation/schemas";

export function ProductImagesManager({ productId, canEdit, onChange }) {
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

  useDeferredRefresh(loadItems);

  async function handleUpload(event) {
    const input = event.currentTarget;
    const file = event.target.files?.[0];
    if (!file || !canEdit) return;
    const validation = mediaFileSchema.safeParse(file);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Tệp ảnh không hợp lệ."); input.value = ""; return; }

    setError("");
    setMessage("");

    try {
      await contentApi.createProductImage(productId, { file });
      setMessage("Đã thêm hình ảnh.");
      await loadItems();
      await onChange?.();
    } catch (err) {
      setError(err.message || "Không tải ảnh lên được.");
    } finally {
      input.value = "";
    }
  }

  async function handlePrimary(imageId) {
    if (!canEdit) return;
    setError("");
    setMessage("");

    try {
      await contentApi.setPrimaryProductImage(imageId);
      setMessage("Đã đặt ảnh đại diện.");
      await loadItems();
      await onChange?.();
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
      await loadItems();
      await onChange?.();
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
          <article key={item.id} className={`${styles.customerCard} ${styles.productImageCard}`}>
            <Image
              className={styles.productImagePreview}
              src={item.imageUrl}
              alt={item.alt || "Hình ảnh sản phẩm"}
              width={120}
              height={90}
              sizes="120px"
            />
            <div>
              <strong>{item.alt || "Hình ảnh sản phẩm"}</strong>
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


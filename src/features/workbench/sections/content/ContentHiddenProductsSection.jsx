"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  FilterBar,
  PaginationControls,
  PanelHeader,
  StatusPill,
} from "./components/ContentFormFields";
import { formatMoney, normalizeItems } from "./model/contentModel";
import { CMS_TABLE_PAGE_SIZE } from "./model/contentConfig";
import useDeferredRefresh from "./hooks/useDeferredRefresh";
import { contentApi } from "@/features/workbench/api/contentApi";
import { hasPermission } from "@/shared/lib/access";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

const DELETION_RETENTION_DAYS = 30;
const DELETION_WARNING_DAYS = 7;

function getDeletionMeta(item) {
  if (!item?.deletedAt) return null;
  const deletedAt = new Date(item.deletedAt);
  const deadline = new Date(deletedAt.getTime() + (DELETION_RETENTION_DAYS * 24 * 60 * 60 * 1000));
  const daysLeft = Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / (24 * 60 * 60 * 1000)));
  return { daysLeft, isWarning: daysLeft <= DELETION_WARNING_DAYS };
}

export default function ContentHiddenProductsSection({ user, onPreviewChange }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);

  const canUpdate = hasPermission(user, "product.update");
  const canDelete = hasPermission(user, "product.delete");

  useEffect(() => {
    onPreviewChange("/products", false);
  }, [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let productsData;

      try {
        productsData = await contentApi.listProducts({ limit: 100, search: query, includeDeleted: true });
      } catch (primaryError) {
        try {
          productsData = await contentApi.listProducts({ limit: 100, search: query });
        } catch {
          productsData = await contentApi.listProducts({ search: query });
        }
        if (!productsData) {
          throw primaryError;
        }
      }

      const hiddenItems = normalizeItems(productsData).filter((item) => (
        Boolean(item.deletedAt)
        || String(item.status || "").toUpperCase() === "DISCONTINUED"
        || String(item.displayStatus || "").toUpperCase() === "INACTIVE"
      ));
      setItems(hiddenItems);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const refreshList = useCallback(() => load(), [load]);

  useDeferredRefresh(refreshList);

  const totalPages = Math.max(1, Math.ceil(items.length / CMS_TABLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = useMemo(() => {
    const start = (safePage - 1) * CMS_TABLE_PAGE_SIZE;
    return items.slice(start, start + CMS_TABLE_PAGE_SIZE);
  }, [items, safePage]);

  const warningCount = useMemo(() => items.filter((item) => getDeletionMeta(item)?.isWarning).length, [items]);

  const restore = async (item) => {
    if (!canUpdate) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      if (item.deletedAt) {
        await contentApi.restoreProduct(item.id);
      } else {
        await contentApi.update("products", item.id, { status: "ACTIVE", displayStatus: "ACTIVE" });
      }
      setMessage("Đã khôi phục sản phẩm.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const softDelete = async (item) => {
    if (!canDelete) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await contentApi.remove("products", item.id);
      setMessage("Đã xóa mềm sản phẩm.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader kicker="Product recycle bin" title="Sản phẩm ẩn và ngừng bán" description={`Quản lý sản phẩm ẩn/xóa mềm. Hiện có ${warningCount} sản phẩm gần tới hạn xóa.`} />
      <FilterBar query={query} setQuery={(value) => { setQuery(value); setPage(1); }} status="" setStatus={() => {}} statusOptions={[]} onRefresh={load} />
      {error && <div className={styles.errorBox}>{error}</div>}
      {message && <div className={styles.successBox}>{message}</div>}
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>SKU</th>
              <th>Giá</th>
              <th>Trạng thái</th>
              <th>Cảnh báo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pagedItems.map((item) => {
              const deletionMeta = getDeletionMeta(item);
              return (
                <tr key={item.id}>
                  <td><div className={styles.nameCell}>{item.thumbnail ? <Image className={styles.thumb} src={item.thumbnail} alt={item.name} width={56} height={56} sizes="56px" /> : <div className={styles.thumbPlaceholder}>No image</div>}<div><strong>{item.name}</strong><span>{item.shortDescription || item.slug}</span></div></div></td>
                  <td>{item.sku || "-"}</td>
                  <td>{formatMoney(item.priceOnline)}</td>
                  <td><StatusPill value={item.deletedAt ? "SOFT_DELETED" : (item.status || item.displayStatus)} /></td>
                  <td>{deletionMeta ? <span className={deletionMeta.isWarning ? styles.errorBox : ""}>{deletionMeta.daysLeft} ngày còn lại</span> : <span>Đang ẩn, chưa xóa mềm</span>}</td>
                  <td><div className={styles.rowActions}>{canUpdate && <button type="button" onClick={() => restore(item)}>Khôi phục</button>}{!item.deletedAt && canDelete && <button type="button" className={styles.ghostDangerButton} onClick={() => softDelete(item)}>Xóa mềm</button>}</div></td>
                </tr>
              );
            })}
            {!items.length && <tr><td colSpan={6} className={styles.emptyRow}>{loading ? "Đang tải dữ liệu..." : "Chưa có sản phẩm ẩn."}</td></tr>}
          </tbody>
        </table>
        <PaginationControls page={safePage} totalPages={totalPages} totalItems={items.length} pageSize={CMS_TABLE_PAGE_SIZE} onPageChange={setPage} />
      </div>
    </section>
  );
}

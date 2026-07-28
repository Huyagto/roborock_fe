"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import { hasPermission } from "@/shared/lib/access";
import { contentProductSchema } from "../validation/contentSchemas";
import { buildProductForm, normalizeItems, parseFeatureLines, parseSpecificationLines, slugify } from "../model/contentModel";
import { CMS_TABLE_PAGE_SIZE, PRODUCT_EMPTY } from "../model/contentConfig";
import useDeferredRefresh from "./useDeferredRefresh";

function buildProductPayload(form, selected) {
  return {
    name: form.name,
    slug: selected?.slug || slugify(form.name),
    brand: form.brand || undefined,
    badge: form.badge || undefined,
    shortDescription: form.shortDescription || undefined,
    description: form.description || undefined,
    features: parseFeatureLines(form.featuresText),
    specifications: parseSpecificationLines(form.specificationsText),
    categoryId: Number(form.categoryId),
    priceOnline: Number(form.priceOnline || 0),
    pricePos: form.pricePos === "" ? undefined : Number(form.pricePos),
    warrantyMonths: Number(form.warrantyMonths),
    metaTitle: form.metaTitle || undefined,
    metaDescription: form.metaDescription || undefined,
    displayStatus: form.displayStatus,
    isFeatured: Boolean(form.isFeatured),
    sortOrder: Number(form.sortOrder || 0),
  };
}

export default function useContentProducts({ user, onPreviewChange }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQueryState] = useState("");
  const [categoryId, setCategoryIdState] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => onPreviewChange("/products", false), [onPreviewChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsData, categoriesData] = await Promise.all([
        contentApi.listProducts({ limit: 100, search: query, categoryId: categoryId || undefined }),
        contentApi.list("categories", { limit: 100 }),
      ]);
      setItems(normalizeItems(productsData).filter((item) => (
        !item.deletedAt
        && String(item.status || "").toUpperCase() !== "DISCONTINUED"
        && String(item.displayStatus || "").toUpperCase() !== "INACTIVE"
      )));
      setCategories(normalizeItems(categoriesData));
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }, [categoryId, query]);

  useDeferredRefresh(load);

  function closeDrawer() {
    setDrawerOpen(false);
    setSelected(null);
    setForm(PRODUCT_EMPTY);
  }

  function openCreate() {
    setSelected(null);
    setForm(PRODUCT_EMPTY);
    setMessage("");
    setError("");
    setDrawerOpen(true);
  }

  function openEdit(item) {
    setSelected(item);
    setForm(buildProductForm(item));
    setMessage("");
    setError("");
    setDrawerOpen(true);
  }

  async function save(event) {
    event.preventDefault();
    if ((!selected?.id && !canCreate) || (selected?.id && !canUpdate)) return;
    const validation = contentProductSchema.safeParse(form);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Dữ liệu sản phẩm không hợp lệ.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = buildProductPayload(form, selected);
      if (selected?.id) {
        await contentApi.update("products", selected.id, payload);
        setMessage("Đã lưu thay đổi sản phẩm.");
      } else {
        await contentApi.create("products", payload);
        setMessage("Đã tạo sản phẩm mới.");
      }
      closeDrawer();
      await load();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!canDelete || !window.confirm(`Ngừng kinh doanh sản phẩm ${item.name}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await contentApi.update("products", item.id, { status: "DISCONTINUED", displayStatus: "INACTIVE" });
      setMessage("Đã chuyển sản phẩm sang danh sách ẩn.");
      await load();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  function setQuery(value) { setQueryState(value); setPage(1); }
  function setCategoryId(value) { setCategoryIdState(value); setPage(1); }

  return {
    canCreate, canDelete, canUpdate, categories, categoryId, closeDrawer, error, form,
    isDrawerOpen, items, load, loading, message, openCreate, openEdit, pagedItems,
    query, remove, safePage, save, saving, selected, setCategoryId, setForm, setPage,
    setQuery, totalPages,
  };
}

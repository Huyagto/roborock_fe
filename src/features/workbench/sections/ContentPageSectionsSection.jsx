"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CONTENT_STATUS_OPTIONS,
  contentApi,
  Field,
  hasPermission,
  inferPageFromSection,
  mapSectionMeta,
  normalizeItems,
  PanelHeader,
  previewPathFromPageKey,
  SECTION_EMPTY,
  SECTION_OPTIONS,
  SelectField,
  StatusPill,
  styles,
  TextAreaField,
} from "./contentSectionShared";

export default function ContentPageSectionsSection({ user, onPreviewChange, refreshToken }) {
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
      const data = await contentApi.list("pageSections");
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
      const data = await contentApi.getSection(key);
      setForm({
        eyebrow: data.eyebrow || "",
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
  }, [loadList, refreshToken]);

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
      await contentApi.updateSection(selectedKey, {
        eyebrow: form.eyebrow || undefined,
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

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Nội dung trang"
        title={mode === "list" ? "Section có sẵn" : "Nội dung trang / Chỉnh sửa"}
        description={
          mode === "list"
            ? "Chỉ sửa text, CTA và media cho các section đã định nghĩa sẵn, không tách sang màn riêng."
            : "Section đang mở dùng cùng form panel với các khu vực workbench khác."
        }
        actionLabel={mode === "list" ? "" : "Quay lại"}
        onAction={mode === "list" ? undefined : () => setMode("list")}
      />

      {error ? <div className={styles.errorBox}>{error}</div> : null}
      {message ? <div className={styles.successBox}>{message}</div> : null}

      {mode === "list" ? (
        <div className={styles.customerCardList}>
          {SECTION_OPTIONS.map((item) => {
            const record = listMap.get(item.value);
            const active = item.value === selectedKey;

            return (
              <button
                key={item.value}
                type="button"
                className={`${styles.customerCard} ${active ? styles.customerCardActive : ""}`}
                onClick={() => {
                  setSelectedKey(item.value);
                  setMode("edit");
                }}
              >
                <div className={styles.stack}>
                  <span>{item.page}</span>
                  <strong>{item.label}</strong>
                  <span>{item.note}</span>
                </div>
                <div className={styles.inlineActions}>
                  <StatusPill value={record?.status || "ACTIVE"} />
                  <span>Sửa</span>
                </div>
              </button>
            );
          })}
          {!SECTION_OPTIONS.length ? <div className={styles.emptyBox}>{loading ? "Đang tải section..." : "Chưa có section."}</div> : null}
        </div>
      ) : (
        <form className={styles.panel} onSubmit={save}>
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.sectionEyebrow}>{selectedMeta?.page}</span>
              <h2>{selectedMeta?.label}</h2>
              <p>{selectedMeta?.note}</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <Field label="Eyebrow / Kicker" value={form.eyebrow} onChange={(value) => setForm((current) => ({ ...current, eyebrow: value }))} />
            <Field label="Tiêu đề" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
            <Field label="Subtitle" value={form.subtitle} onChange={(value) => setForm((current) => ({ ...current, subtitle: value }))} />
            <TextAreaField label="Mô tả" rows={6} value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
            <Field label="Ảnh hiển thị" value={form.imageUrl} onChange={(value) => setForm((current) => ({ ...current, imageUrl: value }))} />
            <Field label="CTA label" value={form.ctaLabel} onChange={(value) => setForm((current) => ({ ...current, ctaLabel: value }))} />
            <Field label="CTA link" value={form.ctaHref} onChange={(value) => setForm((current) => ({ ...current, ctaHref: value }))} />
            <Field label="Video hiển thị" value={form.videoUrl} onChange={(value) => setForm((current) => ({ ...current, videoUrl: value }))} />
            <Field label="Poster video" value={form.posterUrl} onChange={(value) => setForm((current) => ({ ...current, posterUrl: value }))} />
            <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={form.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.secondaryActionButton} onClick={() => setMode("list")}>
              Hủy
            </button>
            <button type="submit" disabled={loading || !canUpdate}>
              Lưu nội dung
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

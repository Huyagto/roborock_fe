"use client";

import Image from "next/image";
import { useEffect } from "react";
import {
  CONTENT_STATUS_OPTIONS,
  Field,
  SelectField,
  styles,
  TextAreaField,
} from "./contentSectionShared";

export default function ContentSectionEditModal({
  canUpdate,
  error,
  form,
  loading,
  onClose,
  onSave,
  selectedMeta,
  setForm,
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !loading) onClose();
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [loading, onClose]);

  const mediaPreview = form.videoUrl || form.posterUrl || form.imageUrl;
  const canPreviewMedia = /^(https?:\/\/|\/|blob:|data:)/i.test(mediaPreview || "");

  return (
    <div className={styles.auditLogModalOverlay} onClick={loading ? undefined : onClose} role="presentation">
      <section
        className={`${styles.auditLogModal} ${styles.contentEditModal}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-section-editor-title"
      >
        <header className={styles.panelHeader}>
          <div>
            <h2 id="content-section-editor-title">{selectedMeta?.label || "Chỉnh sửa nội dung"}</h2>
            <p>{selectedMeta?.note || "Cập nhật nội dung đang hiển thị trên trang khách hàng."}</p>
          </div>
          <button
            type="button"
            className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
            onClick={onClose}
            disabled={loading}
            aria-label="Đóng trình chỉnh sửa nội dung"
            autoFocus
          >
            ×
          </button>
        </header>

        {error ? <div className={styles.errorBox}>{error}</div> : null}

        {loading ? (
          <div className={styles.contentEditLoading}>Đang tải đúng nội dung của khu vực đã chọn...</div>
        ) : (
          <form className={styles.contentEditModalBody} onSubmit={onSave}>
            <div className={styles.contentEditMediaColumn}>
              <strong>Ảnh / video hiện tại</strong>
              {canPreviewMedia ? (
                <div className={styles.contentMediaPreview}>
                  {form.videoUrl ? (
                    <video src={form.videoUrl} poster={form.posterUrl || form.imageUrl || undefined} muted controls />
                  ) : (
                    <Image src={mediaPreview} alt={form.title || selectedMeta?.label || ""} fill sizes="640px" />
                  )}
                </div>
              ) : (
                <div className={styles.contentEditEmptyMedia}>
                  {mediaPreview ? "Nhập URL ảnh hoặc video hợp lệ để xem trước." : "Khu vực này chưa có ảnh hoặc video."}
                </div>
              )}
              <Field label="URL ảnh hiển thị" value={form.imageUrl} onChange={(value) => setForm((current) => ({ ...current, imageUrl: value }))} />
              <Field label="URL video" value={form.videoUrl} onChange={(value) => setForm((current) => ({ ...current, videoUrl: value }))} />
              <Field label="URL ảnh poster video" value={form.posterUrl} onChange={(value) => setForm((current) => ({ ...current, posterUrl: value }))} />
            </div>

            <div className={styles.contentEditFields}>
              <Field label="Eyebrow / Kicker" value={form.eyebrow} onChange={(value) => setForm((current) => ({ ...current, eyebrow: value }))} />
              <Field label="Tiêu đề" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
              <Field label="Subtitle" value={form.subtitle} onChange={(value) => setForm((current) => ({ ...current, subtitle: value }))} />
              <TextAreaField label="Mô tả" rows={4} value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
              <Field label="CTA label" value={form.ctaLabel} onChange={(value) => setForm((current) => ({ ...current, ctaLabel: value }))} />
              <Field label="CTA link" value={form.ctaHref} onChange={(value) => setForm((current) => ({ ...current, ctaHref: value }))} />
              <SelectField
                label="Trạng thái"
                value={form.status}
                options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
              />
              <Field label="Thứ tự hiển thị" type="number" value={form.sortOrder} onChange={(value) => setForm((current) => ({ ...current, sortOrder: value }))} />
            </div>

            <footer className={styles.contentEditActions}>
              <button type="button" className={styles.secondaryActionButton} onClick={onClose}>Hủy</button>
              <button type="submit" disabled={!canUpdate}>Lưu và cập nhật trang khách</button>
            </footer>
          </form>
        )}
      </section>
    </div>
  );
}

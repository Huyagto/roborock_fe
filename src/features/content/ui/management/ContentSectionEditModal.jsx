"use client";

import Image from "next/image";
import Modal from "@/shared/ui/overlay/Modal";
import { CONTENT_STATUS_OPTIONS } from "../../logic/management/model/contentConfig";
import { Field, SelectField, TextAreaField } from "./ContentFormFields";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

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
  const mediaPreview = form.videoUrl || form.posterUrl || form.imageUrl;
  const canPreviewMedia = /^(https?:\/\/|\/|blob:|data:)/i.test(mediaPreview || "");

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={loading}
      title={selectedMeta?.label || "Chỉnh sửa nội dung"}
      description={selectedMeta?.note || "Cập nhật nội dung đang hiển thị trên trang khách hàng."}
      className={`${styles.auditLogModal} ${styles.contentEditModal}`}
    >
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
    </Modal>
  );
}

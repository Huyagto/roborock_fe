"use client";

import { useCallback, useRef, useState } from "react";
import {
  buildSectionForm,
  mapSectionMeta,
} from "../../logic/management/model/contentModel";
import { SECTION_EMPTY, SECTION_OPTIONS } from "../../logic/management/model/contentConfig";
import { PanelHeader, SelectField } from "../../ui/management/ContentFormFields";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import { hasPermission } from "@/shared/lib/access";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { pageSectionSchema } from "../../logic/management/validation/contentSchemas";
import ContentSectionEditModal from "../../ui/management/ContentSectionEditModal";

const PAGE_PREVIEWS = [
  { value: "Trang chủ", path: "/" },
  { value: "Giới thiệu", path: "/introduce" },
  { value: "Sản phẩm", path: "/products" },
];

function getPageForSection(sectionKey) {
  return mapSectionMeta(sectionKey)?.page || "Trang chủ";
}

export default function ContentPageSectionsSection({ user }) {
  const iframeRef = useRef(null);
  const [selectedKey, setSelectedKey] = useState("");
  const [previewPage, setPreviewPage] = useState("Trang chủ");
  const [previewVersion, setPreviewVersion] = useState(0);
  const [form, setForm] = useState(SECTION_EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canUpdate = hasPermission(user, "page_section.update");
  const selectedMeta = mapSectionMeta(selectedKey);
  const currentPreview = PAGE_PREVIEWS.find((item) => item.value === previewPage) || PAGE_PREVIEWS[0];
  const loadDetail = useCallback(async (key) => {
    setLoading(true);
    setError("");
    try {
      const data = await contentApi.getSection(key);
      setForm(buildSectionForm(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const openSection = useCallback((sectionKey) => {
    if (!SECTION_OPTIONS.some((item) => item.value === sectionKey)) return;
    setForm(SECTION_EMPTY);
    setSelectedKey(sectionKey);
    setPreviewPage(getPageForSection(sectionKey));
    setMessage("");
    void loadDetail(sectionKey);
  }, [loadDetail]);

  const closeEditor = useCallback(() => {
    if (loading) return;
    setSelectedKey("");
    setError("");
  }, [loading]);

  const bindPreview = useCallback(() => {
    const frameDocument = iframeRef.current?.contentDocument;
    if (!frameDocument) return;

    const oldStyle = frameDocument.getElementById("pm-content-preview-style");
    oldStyle?.remove();
    const style = frameDocument.createElement("style");
    style.id = "pm-content-preview-style";
    style.textContent = `
      [data-content-section] { cursor: pointer !important; outline: 2px dashed transparent; outline-offset: -2px; transition: outline-color .15s ease; }
      [data-content-section]:hover { outline-color: #dc2626 !important; }
      [data-content-section]:hover::after { content: "Bấm để chỉnh sửa"; position: absolute; z-index: 2147483647; top: 12px; right: 12px; padding: 8px 10px; border-radius: 6px; background: #0f172a; color: #fff; font: 700 12px/1.2 Arial, sans-serif; pointer-events: none; }
    `;
    frameDocument.head.appendChild(style);

    const handleClick = (event) => {
      const target = typeof event.target?.closest === "function"
        ? event.target.closest("[data-content-section]")
        : null;
      const sectionKey = target?.getAttribute("data-content-section");
      if (!sectionKey) return;
      event.preventDefault();
      event.stopPropagation();
      openSection(sectionKey);
    };

    frameDocument.addEventListener("click", handleClick, true);
    iframeRef.current.dataset.previewBound = "true";
  }, [openSection]);

  const save = async (event) => {
    event.preventDefault();
    if (!canUpdate) return;
    const validation = pageSectionSchema.safeParse(form);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Nội dung section không hợp lệ.");
      return;
    }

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
      setMessage("Đã lưu. Bản xem trước đã được cập nhật theo trang khách hàng.");
      setPreviewVersion((current) => current + 1);
      setSelectedKey("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.panel}>
      <PanelHeader
        kicker="Nội dung trang"
        title="Chỉnh trực tiếp trên trang khách hàng"
        description="Chọn một trang, sau đó bấm vào khu vực có viền đỏ trong bản xem trước để sửa đúng nội dung, ảnh hoặc video của khu vực đó."
      />

      <div className={styles.contentEditorToolbar}>
        <SelectField
          label="Trang khách hàng"
          value={previewPage}
          options={PAGE_PREVIEWS.map((item) => ({ value: item.value, label: item.value }))}
          onChange={(value) => {
            setPreviewPage(value);
            setSelectedKey("");
          }}
        />
        <a className={styles.secondaryActionButton} href={currentPreview.path} target="_blank" rel="noreferrer">
          Mở trang khách hàng
        </a>
      </div>

      {error && !selectedKey ? <div className={styles.errorBox}>{error}</div> : null}
      {message ? <div className={styles.successBox}>{message}</div> : null}

      <div className={styles.contentPreviewPane}>
        <div className={styles.contentPreviewHeader}>
          <div>
            <strong>Bản xem trước: {previewPage}</strong>
            <span>Đây là chính giao diện khách hàng, không phải ảnh mô phỏng.</span>
          </div>
          <span className={styles.contentPreviewHint}>Bấm vào khu vực để sửa</span>
        </div>
        <iframe
          key={`${currentPreview.path}-${previewVersion}`}
          ref={iframeRef}
          className={styles.contentPreviewFrame}
          src={`${currentPreview.path}?contentPreview=1&version=${previewVersion}`}
          title={`Bản xem trước ${previewPage}`}
          onLoad={bindPreview}
        />
      </div>

      {selectedKey ? (
        <ContentSectionEditModal
          canUpdate={canUpdate}
          error={error}
          form={form}
          loading={loading}
          onClose={closeEditor}
          onSave={save}
          selectedMeta={selectedMeta}
          setForm={setForm}
        />
      ) : null}
    </section>
  );
}

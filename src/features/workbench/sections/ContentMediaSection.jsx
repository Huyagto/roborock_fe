"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BANNER_EMPTY,
  CONTENT_STATUS_OPTIONS,
  contentApi,
  Field,
  FileField,
  hasPermission,
  inferPageFromSection,
  normalizeItems,
  PAGE_OPTIONS,
  PanelHeader,
  previewPathFromPageKey,
  SelectField,
  StatusPill,
  styles,
  TextAreaField,
  toDateInput,
  VIDEO_EMPTY,
  VIDEO_SECTION_OPTIONS,
} from "./contentSectionShared";

function MediaCard({ title, subtitle, image, status, sortOrder, onEdit, onRemove, canEdit, canDelete, emptyLabel }) {
  return (
    <article className={styles.customerCard}>
      <div className={styles.productInspectorVisual}>
        {image ? <img src={image} alt={title || subtitle || ""} /> : <span>{emptyLabel}</span>}
      </div>
      <div className={styles.stack}>
        <div className={styles.stack}>
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </div>
        <div className={styles.ticketMeta}>
          <StatusPill value={status} />
          <span>Thứ tự {sortOrder || 0}</span>
        </div>
        <div className={styles.inlineActions}>
          {canEdit ? <button type="button" onClick={onEdit}>Sửa</button> : null}
          {canDelete ? <button type="button" onClick={onRemove}>Ẩn</button> : null}
        </div>
      </div>
    </article>
  );
}

export default function ContentMediaSection({ user, onPreviewChange, refreshToken }) {
  const [tab, setTab] = useState("banners");
  const [mode, setMode] = useState("list");
  const [banners, setBanners] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [bannerForm, setBannerForm] = useState(BANNER_EMPTY);
  const [videoForm, setVideoForm] = useState(VIDEO_EMPTY);

  const canReadBanner = hasPermission(user, "banner.read");
  const canCreateBanner = hasPermission(user, "banner.create");
  const canUpdateBanner = hasPermission(user, "banner.update");
  const canDeleteBanner = hasPermission(user, "banner.delete");
  const canReadVideo = hasPermission(user, "video.read");
  const canCreateVideo = hasPermission(user, "video.create");
  const canUpdateVideo = hasPermission(user, "video.update");
  const canDeleteVideo = hasPermission(user, "video.delete");
  const activeTab = canReadBanner ? tab : "videos";

  useEffect(() => {
    if (mode === "list") {
      onPreviewChange("/", false);
      return;
    }

    if (activeTab === "banners") {
      onPreviewChange(previewPathFromPageKey(selectedBanner?.pageKey || bannerForm.pageKey || "home"), true);
      return;
    }

    onPreviewChange(
      previewPathFromPageKey(inferPageFromSection(selectedVideo?.sectionKey || videoForm.sectionKey || "home.hero")),
      true,
    );
  }, [activeTab, bannerForm.pageKey, mode, onPreviewChange, selectedBanner?.pageKey, selectedVideo?.sectionKey, videoForm.sectionKey]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [bannerData, videoData] = await Promise.all([
        canReadBanner ? contentApi.list("banners", { limit: 100 }) : Promise.resolve({ items: [] }),
        canReadVideo ? contentApi.list("videos", { limit: 100, page: 1 }) : Promise.resolve({ items: [] }),
      ]);
      setBanners(normalizeItems(bannerData));
      setVideos(normalizeItems(videoData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [canReadBanner, canReadVideo]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, refreshToken]);

  const backToMediaList = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setBannerForm(BANNER_EMPTY);
    setVideoForm(VIDEO_EMPTY);
    setMode("list");
  };

  const openCreateBanner = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setBannerForm(BANNER_EMPTY);
    setTab("banners");
    setMode("create");
  };

  const openCreateVideo = () => {
    setSelectedBanner(null);
    setSelectedVideo(null);
    setVideoForm(VIDEO_EMPTY);
    setTab("videos");
    setMode("create");
  };

  const saveBanner = async (event) => {
    event.preventDefault();
    if (!selectedBanner?.id && !canCreateBanner) return;
    if (selectedBanner?.id && !canUpdateBanner) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const body = new FormData();
      body.append("pageKey", bannerForm.pageKey);
      if (bannerForm.title) body.append("title", bannerForm.title);
      if (bannerForm.subtitle) body.append("subtitle", bannerForm.subtitle);
      if (bannerForm.ctaText) body.append("ctaText", bannerForm.ctaText);
      if (bannerForm.ctaLink) body.append("ctaLink", bannerForm.ctaLink);
      if (bannerForm.alt) body.append("alt", bannerForm.alt);
      if (bannerForm.desktopImage) body.append("desktopImage", bannerForm.desktopImage);
      if (bannerForm.mobileImage) body.append("mobileImage", bannerForm.mobileImage);
      if (bannerForm.startAt) body.append("startAt", bannerForm.startAt);
      if (bannerForm.endAt) body.append("endAt", bannerForm.endAt);
      body.append("sortOrder", String(bannerForm.sortOrder || 0));
      body.append("status", bannerForm.status);

      if (selectedBanner?.id) {
        await contentApi.updateWithMedia("banners", selectedBanner.id, body);
        setMessage("Đã lưu banner.");
      } else {
        await contentApi.createWithMedia("banners", body);
        setMessage("Đã tạo banner mới.");
      }

      backToMediaList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveVideo = async (event) => {
    event.preventDefault();
    if (!selectedVideo?.id && !canCreateVideo) return;
    if (selectedVideo?.id && !canUpdateVideo) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const body = new FormData();
      body.append("sectionKey", videoForm.sectionKey);
      body.append("pageKey", inferPageFromSection(videoForm.sectionKey));
      if (videoForm.title) body.append("title", videoForm.title);
      if (videoForm.description) body.append("description", videoForm.description);
      if (videoForm.videoUrl) body.append("videoUrl", videoForm.videoUrl);
      if (videoForm.video) body.append("video", videoForm.video);
      if (videoForm.poster) body.append("poster", videoForm.poster);
      body.append("autoplay", String(Boolean(videoForm.autoplay)));
      body.append("muted", String(Boolean(videoForm.muted)));
      body.append("loop", String(Boolean(videoForm.loop)));
      body.append("sortOrder", String(videoForm.sortOrder || 0));
      body.append("status", videoForm.status);

      if (selectedVideo?.id) {
        await contentApi.updateWithMedia("videos", selectedVideo.id, body);
        setMessage("Đã lưu video.");
      } else {
        await contentApi.createWithMedia("videos", body);
        setMessage("Đã tạo video mới.");
      }

      backToMediaList();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editBanner = (item) => {
    setSelectedBanner(item);
    setSelectedVideo(null);
    setBannerForm({
      pageKey: item.pageKey || "home",
      title: item.title || "",
      subtitle: item.subtitle || "",
      ctaText: item.ctaText || "",
      ctaLink: item.ctaLink || "",
      alt: item.alt || "",
      desktopImage: null,
      mobileImage: null,
      startAt: toDateInput(item.startAt),
      endAt: toDateInput(item.endAt),
      sortOrder: item.sortOrder || 0,
      status: item.status || "ACTIVE",
    });
    setTab("banners");
    setMode("edit");
  };

  const editVideo = (item) => {
    setSelectedVideo(item);
    setSelectedBanner(null);
    setVideoForm({
      sectionKey: item.sectionKey || "home.hero",
      title: item.title || "",
      description: item.description || "",
      videoUrl: item.videoUrl || "",
      video: null,
      poster: null,
      autoplay: Boolean(item.autoplay),
      muted: Boolean(item.muted),
      loop: Boolean(item.loop),
      sortOrder: item.sortOrder || 0,
      status: item.status || "ACTIVE",
    });
    setTab("videos");
    setMode("edit");
  };

  const removeBanner = async (item) => {
    if (!canDeleteBanner || !window.confirm(`Ẩn banner ${item.title || item.pageKey}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await contentApi.remove("banners", item.id);
      setMessage("Đã cập nhật banner.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeVideo = async (item) => {
    if (!canDeleteVideo || !window.confirm(`Ẩn video ${item.title || item.sectionKey}?`)) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await contentApi.remove("videos", item.id);
      setMessage("Đã cập nhật video.");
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
        kicker="Media website"
        title={mode === "list" ? "Banner và video trong một nơi" : `Media website / ${mode === "create" ? "Tạo mới" : "Chỉnh sửa"}`}
        description={
          mode === "list"
            ? "Quản lý media website theo cùng layout workbench, không tách CMS riêng."
            : "Form media dùng chung panel, button và grid với các section khác."
        }
        actionLabel={mode === "list" ? (activeTab === "banners" ? (canCreateBanner ? "Tạo banner" : "") : (canCreateVideo ? "Tạo video" : "")) : "Quay lại"}
        onAction={mode === "list" ? (activeTab === "banners" ? openCreateBanner : openCreateVideo) : backToMediaList}
      />

      <div className={styles.inlineActions}>
        <button
          type="button"
          className={activeTab === "banners" ? undefined : styles.secondaryActionButton}
          onClick={() => setTab("banners")}
          disabled={!canReadBanner}
        >
          Banner
        </button>
        <button
          type="button"
          className={activeTab === "videos" ? undefined : styles.secondaryActionButton}
          onClick={() => setTab("videos")}
          disabled={!canReadVideo}
        >
          Video
        </button>
      </div>

      {error ? <div className={styles.errorBox}>{error}</div> : null}
      {message ? <div className={styles.successBox}>{message}</div> : null}

      {activeTab === "banners" && mode === "list" ? (
        <div className={styles.listCards}>
          {banners.map((item) => (
            <MediaCard
              key={item.id}
              title={item.title || "Banner chưa đặt tên"}
              subtitle={PAGE_OPTIONS.find((option) => option.value === item.pageKey)?.label || item.pageKey}
              image={item.desktopImageUrl}
              status={item.status}
              sortOrder={item.sortOrder}
              onEdit={() => editBanner(item)}
              onRemove={() => removeBanner(item)}
              canEdit={canUpdateBanner}
              canDelete={canDeleteBanner}
              emptyLabel="Chưa có ảnh"
            />
          ))}
          {!banners.length ? <div className={styles.emptyBox}>{loading ? "Đang tải banner..." : "Chưa có banner."}</div> : null}
        </div>
      ) : null}

      {activeTab === "banners" && mode !== "list" ? (
        <form className={styles.panel} onSubmit={saveBanner}>
          <div className={styles.panelHeader}>
            <div>
              <h2>{selectedBanner ? selectedBanner.title || "Chỉnh sửa banner" : "Tạo banner mới"}</h2>
              <p>{selectedBanner ? "Cập nhật banner hiển thị trên website client." : "Tạo banner mới cho website client."}</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <SelectField label="Trang hiển thị" value={bannerForm.pageKey} options={PAGE_OPTIONS} onChange={(value) => setBannerForm((current) => ({ ...current, pageKey: value }))} />
            <Field label="Tiêu đề" value={bannerForm.title} onChange={(value) => setBannerForm((current) => ({ ...current, title: value }))} />
            <TextAreaField label="Subtitle" rows={3} value={bannerForm.subtitle} onChange={(value) => setBannerForm((current) => ({ ...current, subtitle: value }))} />
            <Field label="Alt ảnh" value={bannerForm.alt} onChange={(value) => setBannerForm((current) => ({ ...current, alt: value }))} />
            <Field label="CTA text" value={bannerForm.ctaText} onChange={(value) => setBannerForm((current) => ({ ...current, ctaText: value }))} />
            <Field label="CTA link" value={bannerForm.ctaLink} onChange={(value) => setBannerForm((current) => ({ ...current, ctaLink: value }))} />
            <FileField label="Ảnh desktop" onChange={(file) => setBannerForm((current) => ({ ...current, desktopImage: file }))} />
            <FileField label="Ảnh mobile" onChange={(file) => setBannerForm((current) => ({ ...current, mobileImage: file }))} />
            <Field label="Bắt đầu hiển thị" type="datetime-local" value={bannerForm.startAt} onChange={(value) => setBannerForm((current) => ({ ...current, startAt: value }))} />
            <Field label="Kết thúc hiển thị" type="datetime-local" value={bannerForm.endAt} onChange={(value) => setBannerForm((current) => ({ ...current, endAt: value }))} />
            <Field label="Thứ tự hiển thị" type="number" value={bannerForm.sortOrder} onChange={(value) => setBannerForm((current) => ({ ...current, sortOrder: value }))} />
            <SelectField
              label="Trạng thái"
              value={bannerForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setBannerForm((current) => ({ ...current, status: value }))}
            />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.secondaryActionButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" disabled={loading}>{selectedBanner ? "Lưu banner" : "Tạo banner"}</button>
          </div>
        </form>
      ) : null}

      {activeTab === "videos" && mode === "list" ? (
        <div className={styles.listCards}>
          {videos.map((item) => (
            <MediaCard
              key={item.id}
              title={item.title || "Video chưa đặt tên"}
              subtitle={VIDEO_SECTION_OPTIONS.find((option) => option.value === item.sectionKey)?.label || item.sectionKey}
              image={item.posterUrl}
              status={item.status}
              sortOrder={item.sortOrder}
              onEdit={() => editVideo(item)}
              onRemove={() => removeVideo(item)}
              canEdit={canUpdateVideo}
              canDelete={canDeleteVideo}
              emptyLabel="Chưa có poster"
            />
          ))}
          {!videos.length ? <div className={styles.emptyBox}>{loading ? "Đang tải video..." : "Chưa có video."}</div> : null}
        </div>
      ) : null}

      {activeTab === "videos" && mode !== "list" ? (
        <form className={styles.panel} onSubmit={saveVideo}>
          <div className={styles.panelHeader}>
            <div>
              <h2>{selectedVideo ? selectedVideo.title || "Chỉnh sửa video" : "Tạo video mới"}</h2>
              <p>{selectedVideo ? "Cập nhật video hiển thị trên website client." : "Tạo video mới cho website client."}</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <SelectField label="Vị trí video" value={videoForm.sectionKey} options={VIDEO_SECTION_OPTIONS} onChange={(value) => setVideoForm((current) => ({ ...current, sectionKey: value }))} />
            <Field label="Tiêu đề" value={videoForm.title} onChange={(value) => setVideoForm((current) => ({ ...current, title: value }))} />
            <TextAreaField label="Mô tả" rows={4} value={videoForm.description} onChange={(value) => setVideoForm((current) => ({ ...current, description: value }))} />
            <Field label="Video URL nếu không upload file" value={videoForm.videoUrl} onChange={(value) => setVideoForm((current) => ({ ...current, videoUrl: value }))} />
            <FileField label="Upload video" accept="video/*" onChange={(file) => setVideoForm((current) => ({ ...current, video: file }))} />
            <FileField label="Upload poster" accept="image/*" onChange={(file) => setVideoForm((current) => ({ ...current, poster: file }))} />
            <SelectField
              label="Trạng thái"
              value={videoForm.status}
              options={CONTENT_STATUS_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => setVideoForm((current) => ({ ...current, status: value }))}
            />
            <Field label="Thứ tự hiển thị" type="number" value={videoForm.sortOrder} onChange={(value) => setVideoForm((current) => ({ ...current, sortOrder: value }))} />
          </div>
          <div className={styles.inlineActions}>
            <label className={styles.checkboxItem}>
              <input type="checkbox" checked={Boolean(videoForm.autoplay)} onChange={(event) => setVideoForm((current) => ({ ...current, autoplay: event.target.checked }))} />
              <span>
                <strong>Autoplay</strong>
                <small>Tự chạy khi section hiển thị.</small>
              </span>
            </label>
            <label className={styles.checkboxItem}>
              <input type="checkbox" checked={Boolean(videoForm.muted)} onChange={(event) => setVideoForm((current) => ({ ...current, muted: event.target.checked }))} />
              <span>
                <strong>Muted</strong>
                <small>Tắt tiếng khi tự phát.</small>
              </span>
            </label>
            <label className={styles.checkboxItem}>
              <input type="checkbox" checked={Boolean(videoForm.loop)} onChange={(event) => setVideoForm((current) => ({ ...current, loop: event.target.checked }))} />
              <span>
                <strong>Loop</strong>
                <small>Lặp lại video liên tục.</small>
              </span>
            </label>
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.secondaryActionButton} onClick={backToMediaList}>Hủy</button>
            <button type="submit" disabled={loading}>{selectedVideo ? "Lưu video" : "Tạo video"}</button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

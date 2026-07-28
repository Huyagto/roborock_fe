import Image from "next/image";
import { CONTENT_STATUS_OPTIONS, PAGE_OPTIONS, VIDEO_SECTION_OPTIONS } from "../../logic/management/model/contentConfig";
import { Field, FileField, PanelHeader, SelectField, StatusPill, TextAreaField } from "../../ui/management/ContentFormFields";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

function MediaCard({ title, subtitle, image, status, sortOrder, onEdit, onRemove, canEdit, canDelete, emptyLabel }) {
  return (
    <article className={styles.customerCard}>
      <div className={styles.productInspectorVisual}>
        {image ? <Image src={image} alt={title || subtitle || ""} width={560} height={320} sizes="(max-width: 768px) 100vw, 560px" unoptimized={String(image).startsWith("blob:")} /> : <span>{emptyLabel}</span>}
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

export default function ContentMediaView({ activeTab, backToMediaList, bannerForm, banners, canCreateBanner, canCreateVideo, canDeleteBanner, canDeleteVideo, canReadBanner, canReadVideo, canUpdateBanner, canUpdateVideo, editBanner, editVideo, error, loading, message, mode, openCreateBanner, openCreateVideo, removeBanner, removeVideo, saveBanner, saveVideo, selectedBanner, selectedVideo, setBannerForm, setTab, setVideoForm, videoForm, videos }) {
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

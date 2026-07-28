"use client";

import { useCallback, useEffect, useState } from "react";
import {
  buildBannerForm,
  buildVideoForm,
  inferPageFromSection,
  normalizeItems,
  previewPathFromPageKey,
} from "../../logic/management/model/contentModel";
import { BANNER_EMPTY, VIDEO_EMPTY } from "../../logic/management/model/contentConfig";
import useDeferredRefresh from "../../logic/management/hooks/useDeferredRefresh";
import { contentManagementGateway as contentApi } from "@/features/content/logic/management/api/contentManagementGateway";
import { hasPermission } from "@/shared/lib/access";
import ContentMediaView from "./ContentMediaView";
import { bannerSchema, videoSchema } from "../../logic/management/validation/contentSchemas";

export default function ContentMediaSection({ user, onPreviewChange }) {
  const [tab, setTab] = useState("banners");
  const [mode, setMode] = useState("list");
  const [banners, setBanners] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const refreshMedia = useCallback(() => load(), [load]);

  useDeferredRefresh(refreshMedia);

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
    const validation = bannerSchema.safeParse(bannerForm);
    if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu banner không hợp lệ.");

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
    const validation = videoSchema.safeParse(videoForm);
    if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu video không hợp lệ.");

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
    setBannerForm(buildBannerForm(item));
    setTab("banners");
    setMode("edit");
  };

  const editVideo = (item) => {
    setSelectedVideo(item);
    setSelectedBanner(null);
    setVideoForm(buildVideoForm(item));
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

  return <ContentMediaView activeTab={activeTab} backToMediaList={backToMediaList} bannerForm={bannerForm} banners={banners} canCreateBanner={canCreateBanner} canCreateVideo={canCreateVideo} canDeleteBanner={canDeleteBanner} canDeleteVideo={canDeleteVideo} canReadBanner={canReadBanner} canReadVideo={canReadVideo} canUpdateBanner={canUpdateBanner} canUpdateVideo={canUpdateVideo} editBanner={editBanner} editVideo={editVideo} error={error} loading={loading} message={message} mode={mode} openCreateBanner={openCreateBanner} openCreateVideo={openCreateVideo} removeBanner={removeBanner} removeVideo={removeVideo} saveBanner={saveBanner} saveVideo={saveVideo} selectedBanner={selectedBanner} selectedVideo={selectedVideo} setBannerForm={setBannerForm} setTab={setTab} setVideoForm={setVideoForm} videoForm={videoForm} videos={videos} />;
}

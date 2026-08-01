"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import { getSection } from "@/features/content/logic/api/contentGateway";

function buildHeroPayload(section) {
  const sectionMedia = Array.isArray(section?.media) ? section.media : [];
  const sectionVideo = sectionMedia.find((item) => item?.mediaType === "VIDEO" || item?.role === "video");
  const sectionPoster = sectionMedia.find((item) => item?.role === "background" || item?.mediaType === "IMAGE");
  const videoUrl = section?.videoUrl || sectionVideo?.url || "";
  const posterUrl = section?.posterUrl || section?.imageUrl || sectionPoster?.url || "";

  return {
    media: videoUrl || posterUrl ? { videoUrl, posterUrl } : null,
  };
}

function getOptimizedVideoUrl(url) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/video/upload/")) return url;
  const targetWidth = window.innerWidth <= 768 ? 960 : 1280;
  return url.replace(
    "/video/upload/",
    `/video/upload/f_auto,q_auto:eco,vc_auto,w_${targetWidth},c_limit/`,
  );
}

export default function HomeSection({ initialSection = null }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const initialPayload = useMemo(
    () => buildHeroPayload(initialSection),
    [initialSection],
  );
  const [heroMedia, setHeroMedia] = useState(initialPayload.media);
  const [videoReady, setVideoReady] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [optimizedVideoUrl, setOptimizedVideoUrl] = useState("");

  useEffect(() => {
    if (!heroMedia?.videoUrl) return undefined;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = navigator.connection;
    const constrainedNetwork = connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType);
    const constrainedDevice = Number(navigator.deviceMemory || 4) < 4;
    if (prefersReducedMotion || constrainedNetwork || constrainedDevice) return undefined;

    // The hero is above the fold, so begin fetching its first frame as soon as
    // hydration completes. Playback is still paused when the section leaves
    // the viewport by the observer below.
    queueMicrotask(() => {
      setOptimizedVideoUrl(getOptimizedVideoUrl(heroMedia.videoUrl));
      setVideoEnabled(true);
    });
    return undefined;
  }, [heroMedia?.videoUrl]);

  useEffect(() => {
    if (initialSection) {
      return undefined;
    }

    let cancelled = false;

    async function loadHeroMedia() {
      setVideoReady(false);

      try {
        const section = await getSection("home.hero").catch(() => null);
        const payload = buildHeroPayload(section);

        if (!cancelled) {
          setHeroMedia(payload.media);
          if (!payload.media?.videoUrl) {
            setVideoReady(Boolean(payload.media?.posterUrl));
          }
        }
      } catch (error) {
        console.error("Failed to load home hero media", error);
        if (!cancelled) {
        }
      }
    }

    loadHeroMedia();
    return () => {
      cancelled = true;
    };
  }, [initialPayload.media, initialSection]);

  useEffect(() => {
    if (!heroMedia?.videoUrl || !videoEnabled) return;

    const section = sectionRef.current;
    const video = videoRef.current;

    if (!section || !video) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = navigator.connection?.saveData;

    if (prefersReducedMotion || saveData) {
      video.pause();
      video.removeAttribute("autoplay");
      return;
    }

    const playVideo = () => {
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {
          video.pause();
        });
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.2) {
          playVideo();
          return;
        }

        video.pause();
      },
      {
        threshold: [0, 0.2, 0.6],
      }
    );

    observer.observe(section);
    playVideo();

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [heroMedia?.videoUrl, videoEnabled]);

  const handleVideoReady = () => {
    setVideoReady(true);
  };

  const handleVideoError = () => {
    setVideoReady(false);
  };

  return (
    <section ref={sectionRef} className="hero-section" id="hero" data-content-section="home.hero">
      {heroMedia?.posterUrl ? (
        <Image
          className={`hero-bg-poster${videoReady ? " hero-bg-poster--hidden" : ""}`}
          src={heroMedia.posterUrl}
          alt=""
          fill
          sizes="100vw"
          priority
          aria-hidden="true"
        />
      ) : null}
      {heroMedia?.videoUrl && videoEnabled ? (
        <video
          ref={videoRef}
          className={`hero-bg-video${videoReady ? " hero-bg-video--ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          src={optimizedVideoUrl}
          poster={heroMedia.posterUrl || undefined}
          onLoadedMetadata={() => {
            videoRef.current?.play().catch(() => undefined);
          }}
          onLoadedData={handleVideoReady}
          onCanPlay={handleVideoReady}
          onError={handleVideoError}
          aria-hidden="true"
        />
      ) : null}
      <div className="hero-overlay" />
    </section>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import { customerApi } from "@/features/customer/api/customerApi";

function buildHeroPayload(section, video) {
  const sectionMedia = Array.isArray(section?.media) ? section.media : [];
  const sectionVideo = sectionMedia.find((item) => item?.mediaType === "VIDEO" || item?.role === "video");
  const sectionPoster = sectionMedia.find((item) => item?.role === "background" || item?.mediaType === "IMAGE");
  const videoUrl = video?.videoUrl || section?.videoUrl || sectionVideo?.url || "";
  const posterUrl = videoUrl
    ? video?.posterUrl || ""
    : section?.posterUrl || section?.imageUrl || sectionPoster?.url || "";

  return {
    media: videoUrl || posterUrl ? { videoUrl, posterUrl } : null,
  };
}

export default function HomeSection({ initialSection = null, initialVideo = null }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const initialPayload = useMemo(
    () => buildHeroPayload(initialSection, initialVideo),
    [initialSection, initialVideo],
  );
  const [heroMedia, setHeroMedia] = useState(initialPayload.media);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (initialSection || initialVideo) {
      return undefined;
    }

    let cancelled = false;

    async function loadHeroMedia() {
      setVideoReady(false);

      try {
        const [videos, section] = await Promise.all([
          customerApi.listVideos({ sectionKey: "home.hero", limit: 1 }),
          customerApi.getSection("home.hero").catch(() => null),
        ]);
        const video = videos[0];
        const payload = buildHeroPayload(section, video);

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
  }, [initialPayload.media, initialSection, initialVideo]);

  useEffect(() => {
    if (!heroMedia?.videoUrl) return;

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
  }, [heroMedia?.videoUrl]);

  const handleVideoReady = () => {
    setVideoReady(true);
  };

  const handleVideoError = () => {
    setVideoReady(false);
  };

  return (
    <section ref={sectionRef} className="hero-section" id="hero">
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
      {heroMedia?.videoUrl ? (
        <video
          ref={videoRef}
          className={`hero-bg-video${videoReady ? " hero-bg-video--ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          src={heroMedia.videoUrl}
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

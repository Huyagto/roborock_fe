"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { customerApi } from "@/features/customer/api/customerApi";

function buildHeroPayload(section, video) {
  const videoUrl = video?.videoUrl || section?.videoUrl || "";
  const posterUrl = video?.posterUrl || section?.posterUrl || section?.imageUrl || "";

  return {
    content: {
      eyebrow: section?.subtitle || "",
      title: section?.title || video?.title || "",
      description: section?.description || video?.description || "",
      ctaLabel: section?.ctaLabel || "",
      ctaHref: section?.ctaHref || "",
    },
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
  const [heroContent, setHeroContent] = useState(initialPayload.content);
  const [heroLoading, setHeroLoading] = useState(!initialPayload.media);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (initialSection || initialVideo) {
      setHeroMedia(initialPayload.media);
      setHeroContent(initialPayload.content);
      setHeroLoading(false);
      return undefined;
    }

    let cancelled = false;

    async function loadHeroMedia() {
      setHeroLoading(true);
      setVideoReady(false);

      try {
        const [videos, section] = await Promise.all([
          customerApi.listVideos({ sectionKey: "home.hero", limit: 1 }),
          customerApi.getSection("home.hero").catch(() => null),
        ]);
        const video = videos[0];
        const payload = buildHeroPayload(section, video);

        if (!cancelled) {
          setHeroContent(payload.content);
          setHeroMedia(payload.media);
          if (!payload.media?.videoUrl) {
            setHeroLoading(false);
            setVideoReady(Boolean(payload.media?.posterUrl));
          }
        }
      } catch (error) {
        console.error("Failed to load home hero media", error);
        if (!cancelled) {
          setHeroLoading(false);
        }
      }
    }

    loadHeroMedia();
    return () => {
      cancelled = true;
    };
  }, [initialPayload.content, initialPayload.media, initialSection, initialVideo]);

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
    setHeroLoading(false);
  };

  const handleVideoError = () => {
    setVideoReady(false);
    setHeroLoading(false);
  };

  return (
    <section ref={sectionRef} className="hero-section" id="hero">
      {heroMedia?.posterUrl ? (
        <img
          className={`hero-bg-poster${videoReady ? " hero-bg-poster--hidden" : ""}`}
          src={heroMedia.posterUrl}
          alt=""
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
          preload="metadata"
          poster={heroMedia.posterUrl || undefined}
          onLoadedData={handleVideoReady}
          onCanPlay={handleVideoReady}
          onError={handleVideoError}
          aria-hidden="true"
        >
          <source src={heroMedia.videoUrl} type="video/mp4" />
        </video>
      ) : null}
      <div className="hero-overlay" />
      <div className="hero-content">
        {heroContent.eyebrow ? <span className="hero-eyebrow">{heroContent.eyebrow}</span> : null}
        {heroContent.ctaHref && heroContent.ctaLabel ? (
          <div className="hero-cta-row">
            <a href={heroContent.ctaHref} className="btn-primary">
              {heroContent.ctaLabel}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}

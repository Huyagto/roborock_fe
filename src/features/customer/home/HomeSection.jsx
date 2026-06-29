"use client";

import { useEffect, useRef, useState } from "react";

import { customerApi } from "@/features/customer/api/customerApi";

export default function HomeSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [heroMedia, setHeroMedia] = useState(null);
  const [heroContent, setHeroContent] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadHeroMedia() {
      try {
        const [videos, section] = await Promise.all([
          customerApi.listVideos({ sectionKey: "home.hero", limit: 1 }),
          customerApi.getSection("home.hero").catch(() => null),
        ]);
        const video = videos[0];
        const videoUrl = video?.videoUrl || section?.videoUrl;
        const posterUrl = video?.posterUrl || section?.posterUrl || section?.imageUrl;
        const nextContent = {
          eyebrow: section?.subtitle || "",
          title: section?.title || video?.title || "",
          description: section?.description || video?.description || "",
          ctaLabel: section?.ctaLabel || "",
          ctaHref: section?.ctaHref || "",
          posterUrl: posterUrl || "",
        };

        if (!cancelled) {
          setHeroContent(nextContent);
          setHeroMedia(videoUrl || posterUrl ? { videoUrl: videoUrl || "", posterUrl: posterUrl || "" } : null);
        }
      } catch (error) {
        console.error("Failed to load home hero media", error);
      }
    }

    loadHeroMedia();
    return () => {
      cancelled = true;
    };
  }, []);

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

  return (
    <section ref={sectionRef} className="hero-section" id="hero">
      {heroMedia?.videoUrl ? (
        <video
          ref={videoRef}
          className="hero-bg-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroMedia.posterUrl || undefined}
          aria-hidden="true"
        >
          <source src={heroMedia.videoUrl} type="video/mp4" />
        </video>
      ) : heroMedia?.posterUrl ? (
        <img className="hero-bg-video" src={heroMedia.posterUrl} alt="" aria-hidden="true" />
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

"use client";

import { useEffect, useRef } from "react";

const heroVideo = "/videos/roborock-hero.mp4";
const heroPoster = "/images/roborock-hero-poster.jpg";

export default function HomeSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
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
  }, []);

  return (
    <section ref={sectionRef} className="hero-section" id="hero">
      <video
        ref={videoRef}
        className="hero-bg-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={heroPoster}
        aria-hidden="true"
      >
        <source src={heroVideo} type="video/mp4" />
      </video>
    </section>
  );
}

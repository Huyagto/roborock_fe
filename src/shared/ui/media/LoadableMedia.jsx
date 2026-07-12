"use client";

import { useState } from "react";
import Image from "next/image";

import styles from "./LoadableMedia.module.css";

function LoadableMediaContent({
  type = "image",
  src,
  alt = "",
  className = "",
  onReadyChange,
  ...mediaProps
}) {
  const [status, setStatus] = useState(src ? "loading" : "error");

  const settle = (nextStatus) => {
    setStatus(nextStatus);
    onReadyChange?.(true);
  };

  const mediaClassName = `${styles.media} ${status === "loaded" ? styles.mediaReady : styles.mediaLoading} ${className}`.trim();

  return (
    <span className={styles.frame} data-status={status} aria-busy={status === "loading"}>
      {status === "loading" ? <span className={styles.skeleton} aria-hidden="true" /> : null}
      {src && type === "video" ? (
        <video
          {...mediaProps}
          className={mediaClassName}
          onLoadedData={() => settle("loaded")}
          onCanPlay={() => settle("loaded")}
          onError={() => settle("error")}
        >
          <source src={src} />
        </video>
      ) : null}
      {src && type === "image" ? (
        <Image
          {...mediaProps}
          src={src}
          alt={alt}
          className={mediaClassName}
          onLoad={() => settle("loaded")}
          onError={() => settle("error")}
        />
      ) : null}
      {status === "error" ? <span className={styles.fallback} aria-hidden="true" /> : null}
    </span>
  );
}

export default function LoadableMedia(props) {
  return <LoadableMediaContent key={`${props.type || "image"}:${props.src || "empty"}`} {...props} />;
}

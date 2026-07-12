"use client";

import { useCallback, useState } from "react";
import { motion } from "motion/react";

import LoadableMedia from "@/shared/ui/media/LoadableMedia";

export default function MegaMenuProductCard({
  product,
  itemVariants,
  onClick,
  onMediaReady,
  reduceMotion,
  reveal,
}) {
  const [mediaReady, setMediaReady] = useState(!product.image);
  const handleReadyChange = useCallback((ready) => {
    setMediaReady(ready);
    if (ready) onMediaReady(product.id);
  }, [onMediaReady, product.id]);
  const shouldReveal = mediaReady && reveal;

  return (
    <motion.a
      href={product.href}
      className={`mega-product-card${shouldReveal ? " mega-product-card--ready" : " mega-product-card--media-loading"}`}
      variants={reduceMotion ? undefined : itemVariants}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      onClick={onClick}
      aria-busy={!shouldReveal}
    >
      <span className="mega-product-card__image-wrap">
        {product.image ? (
          <LoadableMedia
            src={product.image}
            alt={product.name}
            className="mega-product-card__image"
            width={360}
            height={360}
            sizes="(max-width: 768px) 60vw, 360px"
            onReadyChange={handleReadyChange}
          />
        ) : (
          <span className="mega-product-card__image mega-product-card__image--fallback" aria-hidden="true" />
        )}
        {!shouldReveal ? <span className="mega-product-card__media-cover mega-skeleton" aria-hidden="true" /> : null}
      </span>
      <span className="mega-product-card__body">
        {shouldReveal ? (
          <>
            <span className="mega-product-card__name" title={product.name}>{product.name}</span>
            <span className="mega-product-card__price">{product.price}</span>
            {product.swatches.length ? (
              <span className="mega-product-card__variants">
                <span className="mega-product-card__swatches" aria-hidden="true">
                  {product.swatches.map((swatch) => (
                    <span
                      key={`${product.id}-${swatch.label}`}
                      className="mega-product-card__swatch"
                      style={{ backgroundColor: swatch.color }}
                    />
                  ))}
                </span>
                <span className="mega-product-card__variant-text">{product.variantSummary}</span>
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span className="mega-product-card__name mega-skeleton mega-skeleton--text" aria-hidden="true" />
            <span className="mega-product-card__price mega-skeleton mega-skeleton--price" aria-hidden="true" />
          </>
        )}
      </span>
    </motion.a>
  );
}

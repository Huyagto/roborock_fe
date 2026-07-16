"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { useSection } from "@/features/customer/content/hooks/useContentData";
import { useProducts } from "@/features/customer/products/hooks/useProductData";

function getSectionProductSlug(item) {
  if (item?.itemKey) return String(item.itemKey).trim();

  const href = String(item?.href || "").trim();
  if (!href) return "";

  const cleanPath = href.replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
  const segments = cleanPath.split("/").filter(Boolean);
  return segments.at(-1) || "";
}

function buildFallbackHotspots(products) {
  return products.slice(0, 2).map((item, index) => ({
    ...item,
    sliderIndex: index,
    x: index === 0 ? "48%" : "68%",
    y: index === 0 ? "85%" : "90%",
  }));
}

function wrapIndex(value, length) {
  if (!length) return 0;
  return ((value % length) + length) % length;
}

export default function ShopTheLookSection({ initialProducts = null, initialSection = null }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const carouselRef = useRef(null);
  const pauseSliderRef = useRef(false);
  const { data: products = [] } = useProducts({ limit: 12 }, initialProducts);
  const { data: fetchedSection } = useSection(initialSection ? "" : "home.shop-the-look", initialSection);
  const section = initialSection || fetchedSection;
  const shouldReduceMotion = useReducedMotion();

  const sectionProducts = useMemo(() => {
    const productMap = new Map(
      products.map((product) => [String(product.slug || "").trim(), product]),
    );

    return (section?.items || [])
      .map((item, index) => {
        const slug = getSectionProductSlug(item);
        const matchedProduct = productMap.get(slug);

        // A content item is only actionable when it resolves to a real catalog
        // product. Never keep a stale CMS href that can lead customers to 404.
        if (!matchedProduct) return null;

        return {
          id: item.id || slug || index,
          sliderIndex: index,
          slug,
          name: item?.title || matchedProduct?.name || "Sản phẩm Roborock",
          vendor:
            item?.subtitle ||
            item?.metadata?.vendor ||
            matchedProduct?.vendor ||
            "Roborock Vietnam",
          price: item?.metadata?.priceLabel || matchedProduct?.price || "",
          badge: item?.badge || matchedProduct?.badge || "",
          href: matchedProduct.href,
          image: item?.imageUrl || item?.thumbUrl || matchedProduct?.image || "",
          thumb: item?.thumbUrl || item?.imageUrl || matchedProduct?.image || "",
          colors:
            Array.isArray(matchedProduct?.colors) && matchedProduct.colors.length
              ? matchedProduct.colors
              : ["#000"],
          x: item?.xPosition || "50%",
          y: item?.yPosition || "85%",
        };
      })
      .filter(Boolean);
  }, [products, section?.items]);

  const visibleProducts = sectionProducts.length ? sectionProducts : products;
  const hotspots = sectionProducts.length
    ? sectionProducts.slice(0, 2)
    : buildFallbackHotspots(visibleProducts);
  const lifestyleImage =
    section?.imageUrl ||
    section?.desktopImageUrl ||
    section?.heroImageUrl ||
    "";

  const safeActiveSlide = wrapIndex(activeSlide, visibleProducts.length);

  useEffect(() => {
    if (shouldReduceMotion || visibleProducts.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      if (pauseSliderRef.current || document.hidden) return;
      setActiveSlide((current) => wrapIndex(current + 1, visibleProducts.length));
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [shouldReduceMotion, visibleProducts.length]);

  if (!lifestyleImage || !visibleProducts.length) return null;

  return (
    <section className="shop-look-section" data-content-section="home.shop-the-look">
      <div className="shop-look-grid">
        <div className="shop-look-image-wrap">
          <Image
            className="shop-look-image"
            src={lifestyleImage}
            alt={section?.title || "Roborock lifestyle"}
            width={1200}
            height={900}
            sizes="(max-width: 768px) 100vw, 60vw"
          />
          {hotspots.map((spot) => (
            <motion.button
              key={spot.id}
              type="button"
              className={`shop-look-hotspot${safeActiveSlide === spot.sliderIndex ? " shop-look-hotspot--active" : ""}`}
              style={{ left: spot.x, top: spot.y }}
              onMouseEnter={() => setActiveHotspot(spot.id)}
              onMouseLeave={() => setActiveHotspot(null)}
              onFocus={() => setActiveHotspot(spot.id)}
              onBlur={() => setActiveHotspot(null)}
              onClick={() => setActiveSlide(spot.sliderIndex)}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              aria-label={spot.name}
            >
              <div className="hotspot-ring" />
              <div className="hotspot-dot" />
              <AnimatePresence>
                {activeHotspot === spot.id ? (
                  <motion.div
                    className="hotspot-tooltip"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
                    animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  >
                    <div className="hotspot-thumb-wrap">
                      {spot.thumb ? (
                        <Image className="hotspot-thumb" src={spot.thumb} alt={spot.name} width={72} height={72} sizes="72px" />
                      ) : null}
                    </div>
                    <div className="hotspot-info">
                      <p className="hotspot-name">{spot.name}</p>
                      <p className="hotspot-price">{spot.price}</p>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>

        <div className="shop-look-heading-wrap">
          <div className="shop-look-heading-inner">
            <p className="shop-look-eyebrow">
              {section?.eyebrow || "Đồng Hành Cùng Bạn"}
            </p>
            <h2 className="shop-look-title">
              <span>{section?.title || "Kiến Tạo Cuộc Sống"}&nbsp;</span>
              <span className="shop-look-title-highlight">
                <svg
                  className="shop-look-underline"
                  viewBox="0 0 259 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M4.47827 28.0101C4.47827 28.0101 65.6829 -9.25028 57.0993 9.0472C48.5157 27.3447 45.8586 34.5146 82.1036 13.7047C104.122 1.06284 78.3716 26.6793 117.184 24.0179C141.233 22.3688 184.415 0.295016 254.521 10.7106"
                    stroke="#EA0029"
                    strokeWidth="6.92544"
                    strokeLinecap="round"
                  />
                </svg>
                {section?.subtitle || "Trọn Vẹn"}
              </span>
            </h2>
          </div>
        </div>

        <div
          className="shop-look-carousel-wrap"
          onMouseEnter={() => {
            pauseSliderRef.current = true;
          }}
          onMouseLeave={() => {
            pauseSliderRef.current = false;
          }}
        >
          <div className="shop-look-carousel-shell">
            <div className="shop-look-carousel-viewport" ref={carouselRef}>
              <motion.div
                className="shop-look-carousel-track"
                animate={{ x: `${safeActiveSlide * -100}%` }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.46, ease: [0.22, 1, 0.36, 1] }
                }
                drag={visibleProducts.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.08}
                onDragStart={() => {
                  pauseSliderRef.current = true;
                }}
                onDragEnd={(_, info) => {
                  pauseSliderRef.current = false;
                  if (Math.abs(info.offset.x) < 80) return;
                  if (info.offset.x < 0) {
                    setActiveSlide((current) => wrapIndex(current + 1, visibleProducts.length));
                    return;
                  }
                  setActiveSlide((current) => wrapIndex(current - 1, visibleProducts.length));
                }}
              >
                {visibleProducts.map((product) => (
                  <div className="shop-look-slide" key={product.id}>
                    <Link href={product.href} className="shop-look-card">
                      <div className="shop-look-card-media">
                        {product.image ? (
                          <Image className="shop-look-card-img" src={product.image} alt={product.name} width={480} height={480} sizes="(max-width: 768px) 70vw, 30vw" />
                        ) : null}
                        {product.badge ? (
                          <span className="shop-look-badge">{product.badge}</span>
                        ) : null}
                      </div>
                      <div className="shop-look-card-content">
                        <p className="shop-look-card-vendor">{product.vendor}</p>
                        <div className="shop-look-card-details">
                          <p className="shop-look-card-name" title={product.name}>
                            {product.name}
                          </p>
                          <p className="shop-look-card-price">{product.price}</p>
                        </div>
                        <div className="shop-look-card-colors">
                          {(product.colors || []).map((color, index) => (
                            <span
                              key={`${product.id}-${color}-${index}`}
                              className="shop-look-color-swatch"
                              style={{
                                background: color,
                                border: color === "#fff" ? "1px solid #EEE" : "none",
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </motion.div>
            </div>

            {visibleProducts.length > 1 ? (
              <>
                <button
                  type="button"
                  className="shop-look-arrow shop-look-arrow--prev"
                  onClick={() => setActiveSlide((current) => wrapIndex(current - 1, visibleProducts.length))}
                  aria-label="Card trước"
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  className="shop-look-arrow shop-look-arrow--next"
                  onClick={() => setActiveSlide((current) => wrapIndex(current + 1, visibleProducts.length))}
                  aria-label="Card sau"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </>
            ) : null}
          </div>

          <div className="shop-look-dots">
            {visibleProducts.map((item, index) => (
              <button
                key={item.id || index}
                className={`shop-look-dot${safeActiveSlide === index ? " shop-look-dot--active" : ""}`}
                onClick={() => setActiveSlide(index)}
                aria-label={`Slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import AppRouteLoading from "@/components/loading/AppRouteLoading";
import { formatPrice, useProduct, useProducts } from "@/features/customer/api/customerData";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import styles from "./ProductDetailPage.module.css";

const THUMB_COLLAPSED_COUNT = 4;
const COLOR_LABEL_MAP = new Map([
  ["black", "Đen"],
  ["jet black", "Đen"],
  ["white", "Trắng"],
  ["off white", "Trắng kem"],
  ["gray", "Xám"],
  ["grey", "Xám"],
  ["silver", "Bạc"],
  ["gold", "Vàng"],
  ["rose gold", "Vàng hồng"],
  ["blue", "Xanh dương"],
  ["navy", "Xanh navy"],
  ["green", "Xanh lá"],
  ["red", "Đỏ"],
  ["pink", "Hồng"],
  ["purple", "Tím"],
  ["brown", "Nâu"],
  ["beige", "Be"],
]);

function ChevronDownIcon({ className }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon({ className }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 12H20M14 6L20 12L14 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M11.167 18V10.7H13.617L13.983 7.854H11.167V6.042C11.167 5.217 11.396 4.654 12.579 4.654H14.083V2.108C13.351 2.03 12.615 1.994 11.879 2C9.696 2 8.2 3.333 8.2 5.779V7.85H5.75V10.696H8.2V18H11.167Z"
        fill="currentColor"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M15.75 2.5H18.05L13.025 8.244L18.938 17.5H14.308L10.683 11.89L5.774 17.5H3.473L8.847 11.36L3.188 2.5H7.936L11.213 7.628L15.75 2.5ZM14.943 16.047H16.217L7.244 3.876H5.876L14.943 16.047Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2C5.59 2 3 4.846 3 8.484C3 10.724 4.25 12.721 6.246 13.417C6.45 13.489 6.558 13.457 6.617 13.23C6.658 13.058 6.833 12.315 6.908 12.003C6.933 11.9 6.921 11.81 6.838 11.713C6.346 11.117 5.95 10.015 5.95 8.533C5.95 5.688 8.075 3.15 11.704 3.15C14.837 3.15 17.033 5.286 17.033 8.337C17.033 11.783 15.287 14.162 13.016 14.162C11.762 14.162 10.825 13.122 11.125 11.837C11.487 10.304 12.187 8.652 12.187 7.549C12.187 6.562 11.658 5.736 10.567 5.736C9.284 5.736 8.254 7.065 8.254 8.845C8.254 9.981 8.637 10.748 8.637 10.748C8.637 10.748 7.371 16.111 7.142 17.082C6.842 18.37 7.096 20 7.117 20C7.129 20 7.337 19.713 7.479 19.427C7.887 18.566 8.5 16.763 8.5 16.763C8.704 15.995 9.542 12.795 9.542 12.795C10.091 13.846 11.7 14.734 13.325 14.734C17.754 14.734 20 10.697 20 8.024C20 4.003 16.825 2 10 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.332 4.167H16.665C17.585 4.167 18.332 4.913 18.332 5.833V14.167C18.332 15.087 17.585 15.833 16.665 15.833H3.332C2.412 15.833 1.665 15.087 1.665 14.167V5.833C1.665 4.913 2.412 4.167 3.332 4.167ZM16.665 7.702L10.44 11.593C10.169 11.763 9.827 11.763 9.556 11.593L3.332 7.702V14.167H16.665V7.702ZM3.731 5.833L9.998 9.75L16.265 5.833H3.731Z"
        fill="currentColor"
      />
    </svg>
  );
}

function normalizeSpecItem(item) {
  if (!item) return null;

  if (typeof item === "string") {
    const [label, ...detailParts] = item.split(":");
    const detail = detailParts.join(":").trim();
    return label?.trim() ? { label: label.trim(), detail } : null;
  }

  if (typeof item === "object") {
    const label = String(item.label || item.name || item.key || "").trim();
    const detail = String(item.detail || item.value || item.description || "").trim();
    return label ? { label, detail } : null;
  }

  return null;
}

function normalizeDisplayText(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function normalizeColorLabel(value) {
  const normalizedValue = String(value || "").trim();
  if (!normalizedValue || normalizedValue === "Default Title") {
    return "Tiêu chuẩn";
  }

  const lookupKey = normalizedValue
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  return COLOR_LABEL_MAP.get(lookupKey) || normalizedValue;
}

function getVariantLabel(variant) {
  if (!variant?.colorName || variant.colorName === "Default Title") {
    return "Tiêu chuẩn";
  }

  return variant.colorName;
}

function buildFeatureStory(image, feature, productName) {
  const fallbackTitle = `${productName} nổi bật`;
  const rawFeature = String(feature || "").trim();

  if (!rawFeature) {
    return {
      image,
      title: fallbackTitle,
      description: `Khám phá thêm các góc nhìn và trải nghiệm sử dụng thực tế của ${productName}.`,
    };
  }

  const [titlePart, ...detailParts] = rawFeature.split(":");
  const hasDetail = detailParts.length > 0;
  const title = titlePart?.trim() || fallbackTitle;
  const description = hasDetail ? detailParts.join(":").trim() : rawFeature;

  return {
    image,
    title,
    description,
  };
}

export default function ProductDetailPage({ productSlug, initialProduct = null, initialRelatedProducts = null } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { addItem } = useCart();
  const detailsRef = useRef(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isSubmittingCart, setIsSubmittingCart] = useState(false);
  const [detailState, setDetailState] = useState({
    productSlug: null,
    activeImage: 0,
    openPanel: "description",
    selectedVariantIndex: 0,
    isThumbExpanded: false,
  });

  const { data: product, status } = useProduct(productSlug, initialProduct);
  const relatedQuery = useMemo(
    () => ({
      categorySlug: product?.categorySlug || undefined,
      limit: 8,
      status: "ACTIVE",
    }),
    [product?.categorySlug],
  );
  const { data: relatedProducts = [], status: relatedStatus } = useProducts(relatedQuery, initialRelatedProducts);

  const galleryImages = product?.images || [];
  const relatedItems = useMemo(
    () => relatedProducts.filter((item) => item.slug !== product?.slug).slice(0, 4),
    [product?.slug, relatedProducts],
  );

  if (status === "loading") {
    return (
      <section className={styles.emptyState}>
        <h1 className={styles.emptyTitle}>Đang tải sản phẩm</h1>
        <p className={styles.emptyText}>Thông tin chi tiết đang được tải từ hệ thống.</p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className={styles.emptyState}>
        <h1 className={styles.emptyTitle}>Không tìm thấy sản phẩm</h1>
        <p className={styles.emptyText}>
          Sản phẩm này không còn tồn tại hoặc đã được ẩn khỏi hệ thống.
        </p>
      </section>
    );
  }

  const specificationItems = Array.isArray(product.specifications)
    ? product.specifications.map(normalizeSpecItem).filter(Boolean)
    : [];
  const variantOptions = Array.isArray(product.variants) ? product.variants.filter(Boolean) : [];
  const resolvedState =
    detailState.productSlug === product.slug
      ? detailState
      : {
          productSlug: product.slug,
          activeImage: 0,
          openPanel: "description",
          selectedVariantIndex: 0,
          isThumbExpanded: false,
        };
  const selectedVariant = variantOptions[resolvedState.selectedVariantIndex] || null;
  const shortDescription = normalizeDisplayText(
    product.shortDescription ||
      product.fullDescription ||
      "Thông tin sản phẩm đang được cập nhật.",
  );
  const fullDescription = normalizeDisplayText(
    product.fullDescription || product.shortDescription || "",
  );

  const currentImage =
    (resolvedState.activeImage >= 0 ? galleryImages[resolvedState.activeImage]?.url : null) ||
    selectedVariant?.thumbnail ||
    product.heroImage;
  const displayedPrice = formatPrice(
    selectedVariant?.priceOnline ?? product.rawPrice ?? product.source?.priceOnline ?? 0,
  );
  const featurePreview = Array.isArray(product.features)
    ? product.features.filter(Boolean).slice(0, 3)
    : [];
  const detailStoryBlocks = (product.detailImages || []).map((image, index) =>
    buildFeatureStory(image, product.features?.[index], product.name),
  );
  const canExpandThumbs = galleryImages.length > THUMB_COLLAPSED_COUNT;
  const visibleThumbnails = resolvedState.isThumbExpanded
    ? galleryImages
    : galleryImages.slice(0, THUMB_COLLAPSED_COUNT);

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : `http://localhost:3000${pathname || ""}`;
  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(product.name)}`,
    pinterest: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(currentImage || "")}&description=${encodeURIComponent(product.name)}`,
    mail: `mailto:?subject=${encodeURIComponent(product.name)}&body=${encodeURIComponent(shareUrl)}`,
  };

  function togglePanel(panelKey) {
    setDetailState({
      ...resolvedState,
      openPanel: resolvedState.openPanel === panelKey ? "" : panelKey,
    });
  }

  function handleVariantChange(index) {
    const variant = variantOptions[index];

    if (!variant?.thumbnail) {
      setDetailState({
        ...resolvedState,
        selectedVariantIndex: index,
        activeImage: 0,
      });
      return;
    }

    const matchedImageIndex = galleryImages.findIndex((image) => image.url === variant.thumbnail);
    setDetailState({
      ...resolvedState,
      selectedVariantIndex: index,
      activeImage: matchedImageIndex >= 0 ? matchedImageIndex : -1,
      isThumbExpanded:
        resolvedState.isThumbExpanded || (matchedImageIndex >= THUMB_COLLAPSED_COUNT && matchedImageIndex >= 0),
    });
  }

  function handleThumbnailSelect(index) {
    setDetailState({
      ...resolvedState,
      activeImage: index,
    });
  }

  function toggleThumbExpansion() {
    setDetailState({
      ...resolvedState,
      isThumbExpanded: !resolvedState.isThumbExpanded,
    });
  }

  function navigateTo(href) {
    if (!href) return;
    setIsNavigating(true);
    router.push(href);
  }

  function scrollToDetails() {
    detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleAddToCart({ redirectToCart = false } = {}) {
    const cartId = String(product.id || product.slug || product.name);
    const cartSku = selectedVariant?.sku || product.sku || "ROBOROCK";
    const cartPrice = Number(selectedVariant?.priceOnline ?? product.rawPrice ?? product.source?.priceOnline ?? 0);

    setIsSubmittingCart(true);

    try {
      await addItem({
        id: cartId,
        image: currentImage || product.heroImage || "",
        name: product.name || "San pham Roborock",
        sku: cartSku,
        price: cartPrice,
        qty: 1,
        active: true,
      });

      if (redirectToCart) {
        setIsNavigating(true);
        router.push("/cart");
      }
    } finally {
      setIsSubmittingCart(false);
    }
  }

  return (
    <>
      {isNavigating ? <AppRouteLoading variant="customer" fullscreen /> : null}

      <section className={styles.productSection}>
        <div className={styles.galleryColumn}>
          <div className={styles.productBreadcrumb}>
            <button
              type="button"
              className={styles.productCategory}
              onClick={() => navigateTo(`/products/${product.categorySlug}`)}
            >
              {product.categoryName || "Sản phẩm Roborock"}
            </button>
            <span className={styles.breadcrumbDivider}>/</span>
            <span className={styles.breadcrumbCurrent}>{product.name}</span>
          </div>

          <div className={styles.galleryPanel}>
            <div className={styles.gallery}>
              {galleryImages.length ? (
                <div className={styles.gallerySummary}>
                  <span className={styles.gallerySummaryLabel}>Bộ ảnh sản phẩm</span>
                  <span className={styles.gallerySummaryCount}>
                    {Math.min(
                      resolvedState.activeImage >= 0 ? resolvedState.activeImage + 1 : 1,
                      galleryImages.length,
                    )}
                    /{galleryImages.length}
                  </span>
                </div>
              ) : null}

              <div className={styles.galleryStage}>
                {galleryImages.length ? (
                  <div className={styles.thumbnailRailVertical}>
                    <div
                      className={`${styles.thumbnailStripVertical} ${
                        resolvedState.isThumbExpanded ? styles.thumbnailStripVerticalExpanded : ""
                      }`}
                    >
                      {visibleThumbnails.map((image, index) => {
                        return (
                          <button
                            key={`${image.url}-${index}`}
                            type="button"
                            className={`${styles.thumbnailVertical} ${index === resolvedState.activeImage ? styles.thumbnailActive : ""}`}
                            onClick={() => handleThumbnailSelect(index)}
                            aria-label={`Xem ảnh ${index + 1}`}
                          >
                            <img
                              src={image.url}
                              alt={image.alt || `${product.name} ảnh ${index + 1}`}
                              className={styles.thumbnailImg}
                            />
                          </button>
                        );
                      })}
                    </div>

                    {canExpandThumbs ? (
                      <button
                        type="button"
                        className={`${styles.thumbnailNav} ${resolvedState.isThumbExpanded ? styles.thumbnailNavExpanded : ""}`}
                        onClick={toggleThumbExpansion}
                        aria-label={resolvedState.isThumbExpanded ? "Thu gọn danh sách ảnh" : "Xem thêm ảnh"}
                      >
                        <ChevronDownIcon className={styles.thumbnailNavIconVerticalDown} />
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <div className={styles.mainImageWrapper}>
                  <img src={currentImage} alt={product.name} className={styles.mainImage} />
                </div>
              </div>
            </div>

            {galleryImages.length > 1 ? (
              <p className={styles.galleryHint}>
                Chọn ảnh nhỏ để xem cận cảnh sản phẩm và từng phiên bản.
              </p>
            ) : null}
          </div>
        </div>

        <div className={styles.productInfo}>
          <div className={styles.productInfoPanel}>
            <div className={styles.productTitleRow}>
              <div className={styles.titleBlock}>
                <span className={styles.productEyebrow}>{product.categoryName || "Roborock"}</span>
                <h1 className={styles.productTitle}>{product.name}</h1>
              </div>
              <span className={styles.productPrice}>{displayedPrice}</span>
            </div>

            <div className={styles.variantSection}>
              {variantOptions.length ? (
                <>
                  <div className={styles.variantHeader}>
                    <span className={styles.variantLabel}>Màu sắc:</span>
                    <strong className={styles.variantValue}>
                      {normalizeColorLabel(selectedVariant?.colorName || selectedVariant?.name || "")}
                    </strong>
                  </div>
                  <div className={styles.variantSwatchList} role="list" aria-label="Màu sắc sản phẩm">
                    {variantOptions.map((variant, index) => {
                      const isActive = index === resolvedState.selectedVariantIndex;
                      return (
                        <button
                          key={variant.sku || `${product.slug}-variant-${index}`}
                          type="button"
                          className={`${styles.variantSwatchButton}${isActive ? ` ${styles.variantSwatchButtonActive}` : ""}`}
                          onClick={() => handleVariantChange(index)}
                          aria-label={normalizeColorLabel(variant?.colorName || variant?.name || "")}
                          title={normalizeColorLabel(variant?.colorName || variant?.name || "")}
                        >
                          <span
                            className={styles.variantSwatch}
                            style={{ backgroundColor: variant.colorHex || "#111827" }}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null}

              <p className={styles.productDescription}>
                {product.shortDescription ||
                  product.fullDescription ||
                  "Thông tin sản phẩm đang được cập nhật."}
              </p>

              {featurePreview.length ? (
                <div className={styles.featurePreviewList} aria-label="Điểm nổi bật">
                  {featurePreview.map((feature) => (
                    <span key={feature} className={styles.featurePreviewChip}>
                      {feature}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className={styles.purchaseActions}>
              <button
                type="button"
                className={styles.addToCartButton}
                onClick={() => handleAddToCart()}
                disabled={isSubmittingCart}
              >
                {isSubmittingCart ? "Đang thêm..." : "Thêm vào giỏ hàng"}
              </button>
              <button
                type="button"
                className={styles.buyNowButton}
                onClick={() => handleAddToCart({ redirectToCart: true })}
                disabled={isSubmittingCart}
              >
                {isSubmittingCart ? "Đang xử lý..." : "Mua ngay"}
              </button>
            </div>

            <button type="button" className={styles.inlineDetailButton} onClick={scrollToDetails}>
              <span>Xem chi tiết</span>
              <ArrowRightIcon className={styles.inlineDetailIcon} />
            </button>

            <div className={styles.shareRow}>
              <span className={styles.shareLabel}>Share:</span>
              <div className={styles.shareLinks}>
                <a
                  className={styles.shareLink}
                  href={shareLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chia sẻ Facebook"
                >
                  <FacebookIcon />
                </a>
                <a
                  className={styles.shareLink}
                  href={shareLinks.x}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chia sẻ X"
                >
                  <XIcon />
                </a>
                <a
                  className={styles.shareLink}
                  href={shareLinks.pinterest}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chia sẻ Pinterest"
                >
                  <PinterestIcon />
                </a>
                <a className={styles.shareLink} href={shareLinks.mail} aria-label="Chia sẻ Email">
                  <MailIcon />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section ref={detailsRef} className={styles.detailsSection}>
        <h2 className={styles.detailsHeading}>Chi tiết sản phẩm</h2>

        <div className={styles.accordionList}>
          <div className={styles.accordionItem}>
            <button
              type="button"
              className={styles.accordionHeader}
              onClick={() => togglePanel("description")}
              aria-expanded={resolvedState.openPanel === "description"}
            >
              <span className={styles.accordionTitle}>Mô tả</span>
              <ChevronDownIcon
                className={`${styles.accordionIcon} ${resolvedState.openPanel === "description" ? styles.accordionIconOpen : ""}`}
              />
            </button>
            {resolvedState.openPanel === "description" ? (
              <div className={styles.accordionBody}>{product.fullDescription || product.shortDescription}</div>
            ) : null}
          </div>

          {product.features?.length ? (
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionHeader}
                onClick={() => togglePanel("features")}
                aria-expanded={resolvedState.openPanel === "features"}
              >
                <span className={styles.accordionTitle}>Tính năng nổi bật</span>
                <ChevronDownIcon
                  className={`${styles.accordionIcon} ${resolvedState.openPanel === "features" ? styles.accordionIconOpen : ""}`}
                />
              </button>
              {resolvedState.openPanel === "features" ? (
                <div className={styles.accordionBody}>
                  <ul className={styles.featureList}>
                    {product.features.map((feature) => (
                      <li key={feature} className={styles.featureItem}>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {specificationItems.length ? (
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionHeader}
                onClick={() => togglePanel("specifications")}
                aria-expanded={resolvedState.openPanel === "specifications"}
              >
                <span className={styles.accordionTitle}>Thông số kỹ thuật</span>
                <ChevronDownIcon
                  className={`${styles.accordionIcon} ${resolvedState.openPanel === "specifications" ? styles.accordionIconOpen : ""}`}
                />
              </button>
              {resolvedState.openPanel === "specifications" ? (
                <div className={styles.accordionBody}>
                  <div className={styles.specList}>
                    {specificationItems.map((item) => (
                      <div key={`${item.label}-${item.detail}`} className={styles.specRow}>
                        <span className={styles.specLabel}>{item.label}</span>
                        <span className={styles.specValue}>{item.detail || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {product.detailImages?.length ? (
        <section className={styles.detailGallerySection}>
          <div className={styles.detailGalleryHeader}>
            <h2 className={styles.detailGalleryHeading}>Hình ảnh mô tả</h2>
            <p className={styles.detailGalleryText}>
              Xem chi tiết thiết kế, docking và các góc sử dụng thực tế của {product.name}.
            </p>
          </div>

          <div className={styles.detailStoryList}>
            {detailStoryBlocks.map((block, index) => (
              <article
                key={`${block.image.url}-${index}`}
                className={`${styles.featureStory}${index % 2 === 1 ? ` ${styles.featureStoryReverse}` : ""}`}
              >
                <div className={styles.featureFrame}>
                  <img
                    src={block.image.url}
                    alt={block.image.alt || `${product.name} mô tả ${index + 1}`}
                    className={styles.featureImage}
                  />
                </div>
                <div className={styles.featureStoryContent}>
                  <h3 className={styles.featureStoryTitle}>{block.title}</h3>
                  <p className={styles.featureStoryText}>{block.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {relatedItems.length ? (
        <section className={styles.relatedSection}>
          <div className={styles.relatedHeader}>
            <h2 className={styles.relatedHeading}>Sản phẩm liên quan</h2>
          </div>

          <div className={styles.relatedGrid}>
            {relatedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.productCard}
                onClick={() => navigateTo(item.href)}
              >
                <div className={styles.productCardImageWrapper}>
                  <img src={item.image} alt={item.name} className={styles.productCardImage} />
                </div>
                <div className={styles.productCardInfo}>
                  <p className={styles.productCardVendor}>{item.vendor}</p>
                  <span className={styles.productCardName}>{item.name}</span>
                  <span className={styles.productCardPrice}>{item.price}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : relatedStatus === "loading" ? (
        <section className={styles.relatedSection}>
          <div className={styles.relatedHeader}>
            <h2 className={styles.relatedHeading}>Sản phẩm liên quan</h2>
          </div>
          <div className={styles.relatedLoading}>Đang tải sản phẩm liên quan...</div>
        </section>
      ) : null}
    </>
  );
}

import Image from "next/image";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import { ArrowRightIcon, ChevronDownIcon, FacebookIcon, MailIcon, PinterestIcon, XIcon } from "./ProductDetailIcons";
import { normalizeColorLabel } from "./productDetailViewModel";
import styles from "./ProductDetailPage.module.css";

export default function ProductDetailView({ canExpandThumbs, currentImage, detailStoryBlocks, detailsRef, displayedPrice, featurePreview, galleryImages, handleAddToCart, handleThumbnailSelect, handleVariantChange, isNavigating, isSubmittingCart, navigateTo, product, relatedItems, relatedStatus, resolvedState, scrollToDetails, selectedVariant, shareLinks, specificationItems, togglePanel, toggleThumbExpansion, variantOptions, visibleThumbnails }) {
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
                            <Image
                              src={image.url}
                              alt={image.alt || `${product.name} ảnh ${index + 1}`}
                              className={styles.thumbnailImg}
                              width={96}
                              height={96}
                              sizes="96px"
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
                  <Image src={currentImage} alt={product.name} className={styles.mainImage} width={960} height={960} sizes="(max-width: 768px) 100vw, 55vw" priority />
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
                  <Image
                    src={block.image.url}
                    alt={block.image.alt || `${product.name} mô tả ${index + 1}`}
                    className={styles.featureImage}
                    width={1200}
                    height={800}
                    sizes="(max-width: 768px) 100vw, 55vw"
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
                  <Image src={item.image} alt={item.name} className={styles.productCardImage} width={480} height={480} sizes="(max-width: 640px) 50vw, 25vw" />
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

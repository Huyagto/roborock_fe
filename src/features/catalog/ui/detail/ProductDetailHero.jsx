import Image from "next/image";
import { ArrowRightIcon, ChevronDownIcon, FacebookIcon, MailIcon, PinterestIcon, XIcon } from "./ProductDetailIcons";
import { normalizeColorLabel } from "../../logic/detail/productDetailViewModel";
import styles from "../../styles/detail/ProductDetailPage.module.css";

export function ProductGallery({ product, gallery }) {
  const { canExpandThumbs, currentImage, images, state, visibleThumbnails, onNavigate, onSelect, onToggleExpansion } = gallery;
  return <div className={styles.galleryColumn}>
    <div className={styles.productBreadcrumb}>
      <button type="button" className={styles.productCategory} onClick={() => onNavigate(`/products/${product.categorySlug}`)}>{product.categoryName || "Sản phẩm Roborock"}</button>
      <span className={styles.breadcrumbDivider}>/</span><span className={styles.breadcrumbCurrent}>{product.name}</span>
    </div>
    <div className={styles.galleryPanel}>
      <div className={styles.gallery}>
        {images.length ? <div className={styles.gallerySummary}><span className={styles.gallerySummaryLabel}>Bộ ảnh sản phẩm</span><span className={styles.gallerySummaryCount}>{Math.min(state.activeImage >= 0 ? state.activeImage + 1 : 1, images.length)}/{images.length}</span></div> : null}
        <div className={styles.galleryStage}>
          {images.length ? <div className={styles.thumbnailRailVertical}>
            <div className={`${styles.thumbnailStripVertical} ${state.isThumbExpanded ? styles.thumbnailStripVerticalExpanded : ""}`}>
              {visibleThumbnails.map((image, index) => <button key={`${image.url}-${index}`} type="button" className={`${styles.thumbnailVertical} ${index === state.activeImage ? styles.thumbnailActive : ""}`} onClick={() => onSelect(index)} aria-label={`Xem ảnh ${index + 1}`}><Image src={image.url} alt={image.alt || `${product.name} ảnh ${index + 1}`} className={styles.thumbnailImg} width={96} height={96} sizes="96px" /></button>)}
            </div>
            {canExpandThumbs ? <button type="button" className={`${styles.thumbnailNav} ${state.isThumbExpanded ? styles.thumbnailNavExpanded : ""}`} onClick={onToggleExpansion} aria-label={state.isThumbExpanded ? "Thu gọn danh sách ảnh" : "Xem thêm ảnh"}><ChevronDownIcon className={styles.thumbnailNavIconVerticalDown} /></button> : null}
          </div> : null}
          <div className={styles.mainImageWrapper}><Image src={currentImage} alt={product.name} className={styles.mainImage} width={1920} height={1920} sizes="100vw" quality={95} priority /></div>
        </div>
      </div>
      {images.length > 1 ? <p className={styles.galleryHint}>Chọn ảnh nhỏ để xem cận cảnh sản phẩm và từng phiên bản.</p> : null}
    </div>
  </div>;
}

function ShareLinks({ links }) {
  return <div className={styles.shareRow}><span className={styles.shareLabel}>Share:</span><div className={styles.shareLinks}>
    <a className={styles.shareLink} href={links.facebook} target="_blank" rel="noreferrer" aria-label="Chia sẻ Facebook"><FacebookIcon /></a>
    <a className={styles.shareLink} href={links.x} target="_blank" rel="noreferrer" aria-label="Chia sẻ X"><XIcon /></a>
    <a className={styles.shareLink} href={links.pinterest} target="_blank" rel="noreferrer" aria-label="Chia sẻ Pinterest"><PinterestIcon /></a>
    <a className={styles.shareLink} href={links.mail} aria-label="Chia sẻ Email"><MailIcon /></a>
  </div></div>;
}

export function ProductPurchasePanel({ product, purchase }) {
  const { displayedPrice, featurePreview, isSubmitting, selectedVariant, selectedVariantIndex, shareLinks, variants, onAddToCart, onScrollToDetails, onVariantChange } = purchase;
  return <div className={styles.productInfo}><div className={styles.productInfoPanel}>
    <div className={styles.productTitleRow}><div className={styles.titleBlock}><span className={styles.productEyebrow}>{product.categoryName || "Roborock"}</span><h1 className={styles.productTitle}>{product.name}</h1></div><span className={styles.productPrice}>{displayedPrice}</span></div>
    <div className={styles.variantSection}>
      {variants.length ? <><div className={styles.variantHeader}><span className={styles.variantLabel}>Màu sắc:</span><strong className={styles.variantValue}>{normalizeColorLabel(selectedVariant?.colorName || selectedVariant?.name || "")}</strong></div>
        <div className={styles.variantSwatchList} role="list" aria-label="Màu sắc sản phẩm">{variants.map((variant, index) => { const label = normalizeColorLabel(variant?.colorName || variant?.name || ""); return <button key={variant.sku || `${product.slug}-variant-${index}`} type="button" className={`${styles.variantSwatchButton}${index === selectedVariantIndex ? ` ${styles.variantSwatchButtonActive}` : ""}`} onClick={() => onVariantChange(index)} aria-label={label} title={label}><span className={styles.variantSwatch} style={{ backgroundColor: variant.colorHex || "#111827" }} aria-hidden="true" /></button>; })}</div></> : null}
      <p className={styles.productDescription}>{product.shortDescription || product.fullDescription || "Thông tin sản phẩm đang được cập nhật."}</p>
      {featurePreview.length ? <div className={styles.featurePreviewList} aria-label="Điểm nổi bật">{featurePreview.map((feature) => <span key={feature} className={styles.featurePreviewChip}>{feature}</span>)}</div> : null}
    </div>
    <div className={styles.purchaseActions}>
      <button type="button" className={styles.addToCartButton} onClick={() => onAddToCart()} disabled={isSubmitting}>{isSubmitting ? "Đang thêm..." : "Thêm vào giỏ hàng"}</button>
      <button type="button" className={styles.buyNowButton} onClick={() => onAddToCart({ redirectToCart: true })} disabled={isSubmitting}>{isSubmitting ? "Đang xử lý..." : "Mua ngay"}</button>
    </div>
    <button type="button" className={styles.inlineDetailButton} onClick={onScrollToDetails}><span>Xem chi tiết</span><ArrowRightIcon className={styles.inlineDetailIcon} /></button>
    <ShareLinks links={shareLinks} />
  </div></div>;
}

export default function ProductDetailHero({ product, gallery, purchase }) {
  return <section className={styles.productSection}><ProductGallery product={product} gallery={gallery} /><ProductPurchasePanel product={product} purchase={purchase} /></section>;
}

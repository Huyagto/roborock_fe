import Image from "next/image";
import { ChevronDownIcon } from "./ProductDetailIcons";
import styles from "../../styles/detail/ProductDetailPage.module.css";

export function ProductDetails({ detailsRef, product, specificationItems, openPanel, onTogglePanel }) {
  return (
    <section ref={detailsRef} className={styles.detailsSection}>
      <h2 className={styles.detailsHeading}>Chi tiết sản phẩm</h2>
      <div className={styles.accordionList}>
        <DetailPanel title="Mô tả" panel="description" openPanel={openPanel} onToggle={onTogglePanel}>
          {product.fullDescription || product.shortDescription}
        </DetailPanel>
        {product.features?.length ? (
          <DetailPanel title="Tính năng nổi bật" panel="features" openPanel={openPanel} onToggle={onTogglePanel}>
            <ul className={styles.featureList}>{product.features.map((feature) => <li key={feature} className={styles.featureItem}>{feature}</li>)}</ul>
          </DetailPanel>
        ) : null}
        {specificationItems.length ? (
          <DetailPanel title="Thông số kỹ thuật" panel="specifications" openPanel={openPanel} onToggle={onTogglePanel}>
            <div className={styles.specList}>{specificationItems.map((item) => <div key={`${item.label}-${item.detail}`} className={styles.specRow}><span className={styles.specLabel}>{item.label}</span><span className={styles.specValue}>{item.detail || "-"}</span></div>)}</div>
          </DetailPanel>
        ) : null}
      </div>
    </section>
  );
}

function DetailPanel({ title, panel, openPanel, onToggle, children }) {
  const open = openPanel === panel;
  return (
    <div className={styles.accordionItem}>
      <button type="button" className={styles.accordionHeader} onClick={() => onToggle(panel)} aria-expanded={open}>
        <span className={styles.accordionTitle}>{title}</span>
        <ChevronDownIcon className={`${styles.accordionIcon} ${open ? styles.accordionIconOpen : ""}`} />
      </button>
      {open ? <div className={styles.accordionBody}>{children}</div> : null}
    </div>
  );
}

export function ProductStory({ product, blocks }) {
  if (!product.detailImages?.length) return null;
  return (
    <section className={styles.detailGallerySection}>
      <div className={styles.detailGalleryHeader}><h2 className={styles.detailGalleryHeading}>Hình ảnh mô tả</h2><p className={styles.detailGalleryText}>Xem chi tiết thiết kế, docking và các góc sử dụng thực tế của {product.name}.</p></div>
      <div className={styles.detailStoryList}>{blocks.map((block, index) => <article key={`${block.image.url}-${index}`} className={`${styles.featureStory}${index % 2 === 1 ? ` ${styles.featureStoryReverse}` : ""}`}><div className={styles.featureFrame}><Image src={block.image.url} alt={block.image.alt || `${product.name} mô tả ${index + 1}`} className={styles.featureImage} width={1200} height={800} sizes="(max-width: 768px) 100vw, 55vw" /></div><div className={styles.featureStoryContent}><h3 className={styles.featureStoryTitle}>{block.title}</h3><p className={styles.featureStoryText}>{block.description}</p></div></article>)}</div>
    </section>
  );
}

export function RelatedProducts({ items, status, onNavigate }) {
  if (!items.length && status !== "loading") return null;
  return (
    <section className={styles.relatedSection}>
      <div className={styles.relatedHeader}><h2 className={styles.relatedHeading}>Sản phẩm liên quan</h2></div>
      {items.length ? <div className={styles.relatedGrid}>{items.map((item) => <button key={item.id} type="button" className={styles.productCard} onClick={() => onNavigate(item.href)}><div className={styles.productCardImageWrapper}><Image src={item.image} alt={item.name} className={styles.productCardImage} width={480} height={480} sizes="(max-width: 640px) 50vw, 25vw" /></div><div className={styles.productCardInfo}><p className={styles.productCardVendor}>{item.vendor}</p><span className={styles.productCardName}>{item.name}</span><span className={styles.productCardPrice}>{item.price}</span></div></button>)}</div> : <div className={styles.relatedLoading}>Đang tải sản phẩm liên quan...</div>}
    </section>
  );
}

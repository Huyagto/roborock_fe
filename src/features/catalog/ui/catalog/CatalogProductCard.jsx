import Image from "next/image";
import { getProductSwatches } from "../../logic/catalog/catalogViewModel";
import styles from "../../styles/catalog/ProductCatalogSection.module.css";

export default function CatalogProductCard({ isRecentlyAdded, onAddToCart, onOpen, product }) {
  const swatches = getProductSwatches(product);

  const openProduct = () => onOpen(product.href);
  return (
    <article
      className={styles.productCard}
      role={product.href ? "link" : undefined}
      tabIndex={product.href ? 0 : undefined}
      onClick={openProduct}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProduct();
        }
      }}
    >
      <div className={styles.cardMedia}>
        <div className={styles.cardImageWrapper}>
          {product.image ? (
            <Image className={styles.cardImage} src={product.image} alt={product.name || "Sản phẩm Roborock"} width={480} height={480} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
          ) : null}
        </div>
        {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
      </div>
      <div className={styles.cardContent}>
        <div className={styles.cardTop}><p className={styles.cardVendor}>{product.vendor || "Roborock Vietnam"}</p></div>
        <div className={styles.cardDetails}>
          <h3 className={styles.cardName} title={product.name}>{product.name}</h3>
          <span className={styles.cardPrice} title={product.price}>{product.price}</span>
        </div>
        <div className={styles.cardBottom}>
          <ul className={styles.swatchList} aria-label="Màu sắc">
            {swatches.map((swatch, index) => (
              <li key={`${swatch.color}-${index}`} className={styles.swatchItem}>
                <span className={`${styles.swatch}${index === 0 ? ` ${styles.swatchSelected}` : ""}`} style={{ background: swatch.color }} title={swatch.label} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.cardActions}>
          <button type="button" className={`${styles.addCartButton}${isRecentlyAdded ? ` ${styles.addCartButtonAdded}` : ""}`} onClick={(event) => onAddToCart(event, product)}>
            {isRecentlyAdded ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
          </button>
        </div>
      </div>
    </article>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import useProducts from "@/hooks/useProducts";
import styles from "./ProductCatalogSection.module.css";

const CATEGORY_API_SLUGS = {
  "may-hut-bui-lau-nha": "may-hut-bui",
};

const CATEGORY_LABELS = {
  "robot-hut-bui": "Tất cả Robot hút bụi",
  "may-hut-bui": "Tất cả Máy hút bụi lau nhà",
  "may-hut-bui-lau-nha": "Tất cả Máy hút bụi lau nhà",
};

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return "";

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
}

function getProductImage(product) {
  if (product.thumbnail) return product.thumbnail;

  const images = Array.isArray(product.images) ? product.images : [];
  const primaryImage = images.find((image) => image.isPrimary);
  return primaryImage?.imageUrl || images[0]?.imageUrl || product.variants?.[0]?.thumbnail || undefined;
}

function getProductSwatches(product) {
  if (!Array.isArray(product.variants)) return [];

  return product.variants.filter((variant) => variant.colorHex).map((variant) => ({
    color: variant.colorHex,
    label: variant.colorName || variant.name || variant.colorHex,
  }));
}

function FilterIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1.5 15H4M4 15C4 16.6569 5.34315 18 7 18C8.65685 18 10 16.6569 10 15C10 13.3431 8.65685 12 7 12C5.34315 12 4 13.3431 4 15ZM18 7H20.5M18 7C18 8.65685 16.6569 10 15 10C13.3431 10 12 8.65685 12 7C12 5.34315 13.3431 4 15 4C16.6569 4 18 5.34315 18 7ZM13 15H20.5M1.5 7H9"
        stroke="#343538"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 4L6 8L10 4" stroke="#343538" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProductCatalogSection({
  categorySlug,
  productSlug,
  searchQuery = "",
  initialProduct = null,
} = {}) {
  const router = useRouter();
  const activeSlug = initialProduct?.category?.slug || categorySlug || productSlug || "robot-hut-bui";
  const apiCategorySlug = CATEGORY_API_SLUGS[activeSlug] || activeSlug;
  const normalizedQuery = searchQuery.trim();
  const querySignature = `${apiCategorySlug}:${normalizedQuery}`;
  const [pageSelection, setPageSelection] = useState({ signature: querySignature, page: 1 });
  const page = pageSelection.signature === querySignature ? pageSelection.page : 1;
  const query = useMemo(
    () => ({
      page,
      limit: 12,
      status: "ACTIVE",
      search: normalizedQuery || undefined,
      categorySlug: normalizedQuery ? undefined : apiCategorySlug,
    }),
    [apiCategorySlug, normalizedQuery, page],
  );
  const {
    products: apiProducts,
    pagination: apiPagination,
  } = useProducts(query, { enabled: !initialProduct });
  const products = initialProduct ? [initialProduct] : apiProducts;
  const pagination = initialProduct
    ? { total: 1, page: 1, limit: 1, totalPages: 1 }
    : apiPagination;
  const currentPage = Number(pagination?.page) || 1;
  const totalPages = Number(pagination?.totalPages) || 0;
  const totalProducts = Number(pagination?.total) || products.length;
  const subcollections = [
    {
      label: normalizedQuery
        ? "Tất cả kết quả"
        : CATEGORY_LABELS[apiCategorySlug] || products[0]?.category?.name || "Tất cả sản phẩm",
      count: totalProducts,
      active: true,
    },
  ];
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  const openProduct = (slug) => {
    if (slug) router.push(`/products/${slug}`);
  };

  const changePage = (event, nextPage) => {
    event.preventDefault();
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;

    setPageSelection({ signature: querySignature, page: nextPage });
    document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className={styles.catalogSection} data-product-catalog>
      <div className={styles.collectionWrapper}>
        {/* Topbar */}
        <div className={styles.topbarContainer} data-product-catalog-bar>
          <div className={styles.topbarDivider} />
          <div className={styles.topbar}>
            <button className={styles.filterButton} type="button">
              <FilterIcon />
              <span className={styles.filterButtonLabel}>Hiện bộ lọc</span>
            </button>

            <nav className={styles.subcollectionNav} aria-label="Dòng sản phẩm">
              <ul className={styles.subcollectionList}>
                {subcollections.map((sub, i) => (
                  <li key={sub.label} className={styles.subcollectionItem}>
                    {i > 0 && <span className={styles.subcollectionDivider} aria-hidden="true" />}
                    <a
                      href="#product-grid"
                      className={`${styles.subcollectionLink}${sub.active ? ` ${styles.subcollectionLinkActive}` : ""}`}
                    >
                      {sub.label}
                      <sup className={styles.subcollectionCount}>{sub.count}</sup>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.sortWrapper}>
              <span className={styles.sortLabel}>Sắp xếp theo:</span>
              <button className={styles.sortButton} type="button">
                Bán chạy nhất
                <ChevronIcon />
              </button>
            </div>
          </div>
        </div>

        {normalizedQuery && (
          <div className={styles.searchSummary}>
            <p className={styles.searchEyebrow}>Kết quả tìm kiếm</p>
            <h2 className={styles.searchTitle}>
              {`${totalProducts} sản phẩm phù hợp với "${normalizedQuery}"`}
            </h2>
          </div>
        )}

        {/* Product grid */}
        <div className={styles.productGrid} id="product-grid" aria-label="Danh sách sản phẩm">
          {products.map((product) => {
            const swatches = getProductSwatches(product);

            return (
              <article
                key={product.id || product.slug || product.name}
                className={styles.productCard}
                role={product.slug ? "link" : undefined}
                tabIndex={product.slug ? 0 : undefined}
                onClick={() => openProduct(product.slug)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openProduct(product.slug);
                  }
                }}
              >
                <div className={styles.cardMedia}>
                  <div className={styles.cardImageWrapper}>
                    <img
                      className={styles.cardImage}
                      src={getProductImage(product)}
                      alt={product.name || "Sản phẩm Roborock"}
                    />
                  </div>
                  {product.badge && (
                    <span className={styles.cardBadge}>{product.badge}</span>
                  )}
                </div>

                <div className={styles.cardContent}>
                  <div className={styles.cardTop}>
                    <p className={styles.cardVendor}>{product.brand || "Roborock Vietnam"}</p>
                  </div>
                  <div className={styles.cardDetails}>
                    <h3 className={styles.cardName}>{product.name}</h3>
                    <span className={styles.cardPrice}>{formatPrice(product.priceOnline)}</span>
                  </div>
                  <div className={styles.cardBottom}>
                    <ul className={styles.swatchList} aria-label="Màu sắc">
                      {swatches.map((swatch, idx) => (
                        <li key={`${swatch.color}-${idx}`} className={styles.swatchItem}>
                          <span
                            className={`${styles.swatch}${idx === 0 ? ` ${styles.swatchSelected}` : ""}`}
                            style={{ background: swatch.color }}
                            aria-label={swatch.label}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Pagination */}
        <nav className={styles.pagination} aria-label="Phân trang">
          <ul className={styles.pageList}>
            {pageNumbers.map((pageNumber) => (
              <li key={pageNumber}>
                <a
                  href="#product-grid"
                  className={`${styles.pageLink}${pageNumber === currentPage ? ` ${styles.pageLinkActive}` : ""}`}
                  aria-current={pageNumber === currentPage ? "page" : undefined}
                  onClick={(event) => changePage(event, pageNumber)}
                >
                  {pageNumber}
                </a>
              </li>
            ))}
            {currentPage < totalPages && (
              <li>
                <a href="#product-grid" className={styles.pageNext} onClick={(event) => changePage(event, currentPage + 1)}>
                  Trang sau →
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </section>
  );
}

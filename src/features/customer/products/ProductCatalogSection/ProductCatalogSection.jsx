"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { mapProduct, normalizeSearchText } from "@/features/customer/api/customerData";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import AppRouteLoading from "@/components/loading/AppRouteLoading";
import useProducts from "@/hooks/useProducts";
import styles from "./ProductCatalogSection.module.css";

const CATEGORY_API_SLUGS = {
  "may-hut-bui-lau-nha": "may-hut-bui",
};

const CATEGORY_ROUTE_SLUGS = {
  "may-hut-bui": "may-hut-bui-lau-nha",
};

const CATEGORY_LABELS = {
  "robot-hut-bui": "Tất cả Robot hút bụi",
  "may-hut-bui": "Tất cả Máy hút bụi lau nhà",
  "may-hut-bui-lau-nha": "Tất cả Máy hút bụi lau nhà",
};

function getRouteCategorySlug(slug) {
  return CATEGORY_ROUTE_SLUGS[slug] || slug || "robot-hut-bui";
}

function getProductSwatches(product) {
  const source = product.source || product;

  if (Array.isArray(source.variants)) {
    const variantSwatches = source.variants
      .filter((variant) => variant.colorHex)
      .map((variant) => ({
        color: variant.colorHex,
        label: variant.colorName || variant.name || variant.colorHex,
      }));

    if (variantSwatches.length) return variantSwatches;
  }

  if (Array.isArray(product.colors) && product.colors.length) {
    return product.colors.map((color) => ({
      color,
      label: color === "#000" ? "Đen" : color,
    }));
  }

  return [{ color: "#000", label: "Đen" }];
}

function mapCatalogProduct(product, fallbackCategorySlug) {
  const mapped = mapProduct(product);
  const categorySlug = mapped.categorySlug || fallbackCategorySlug;
  const routeCategorySlug = getRouteCategorySlug(categorySlug);

  return {
    ...mapped,
    categorySlug,
    href: mapped.slug ? `/products/${routeCategorySlug}/${mapped.slug}` : "",
    searchText: normalizeSearchText(
      `${mapped.name || ""} ${mapped.vendor || ""} ${mapped.categoryName || ""} ${product.category?.name || ""}`
    ),
  };
}

function getProductNumericPrice(product) {
  const source = product.source || product;
  const candidatePrice =
    source.priceSale ??
    source.priceOnline ??
    source.pricePos ??
    source.basePrice ??
    source.price ??
    product.price;

  if (typeof candidatePrice === "number") return candidatePrice;

  const normalizedPrice = String(candidatePrice || "").replace(/[^\d]/g, "");
  return normalizedPrice ? Number(normalizedPrice) : 0;
}

function getProductSku(product) {
  const source = product.source || product;
  return source.sku || product.sku || product.slug || product.id || "ROBOROCK";
}

function FilterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M2.25 4.5H15.75M4.5 9H13.5M6.75 13.5H11.25" stroke="#343538" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="6" cy="4.5" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" />
      <circle cx="12" cy="9" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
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
  const { addItem } = useCart();
  const activeSlug = categorySlug || productSlug || initialProduct?.category?.slug || "robot-hut-bui";
  const apiCategorySlug = CATEGORY_API_SLUGS[activeSlug] || activeSlug;
  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = normalizeSearchText(trimmedQuery);
  const querySignature = `${apiCategorySlug}:${trimmedQuery}`;
  const [pageSelection, setPageSelection] = useState({ signature: querySignature, page: 1 });
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const page = pageSelection.signature === querySignature ? pageSelection.page : 1;
  const query = useMemo(
    () => ({
      page,
      limit: 12,
      status: "ACTIVE",
      search: trimmedQuery || undefined,
      categorySlug: trimmedQuery ? undefined : apiCategorySlug,
    }),
    [apiCategorySlug, page, trimmedQuery],
  );

  const {
    products: apiProducts,
    pagination: apiPagination,
    loading,
    error,
  } = useProducts(query, { enabled: !initialProduct });

  const products = useMemo(() => {
    const rawProducts = initialProduct ? [initialProduct] : apiProducts;
    return rawProducts.map((product) => mapCatalogProduct(product, apiCategorySlug));
  }, [apiCategorySlug, apiProducts, initialProduct]);

  const pagination = initialProduct
    ? { total: 1, page: 1, limit: 1, totalPages: 1 }
    : apiPagination;
  const currentPage = Number(pagination?.page) || 1;
  const totalPages = Number(pagination?.totalPages) || 0;
  const totalProducts = Number(pagination?.total) || products.length;
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const displayQuery = trimmedQuery || searchQuery;
  const subcollections = [
    {
      slug: getRouteCategorySlug(apiCategorySlug),
      label: trimmedQuery
        ? "Tất cả kết quả"
        : CATEGORY_LABELS[apiCategorySlug] || products[0]?.categoryName || "Tất cả sản phẩm",
      count: totalProducts,
      active: true,
    },
  ];

  const openProduct = (href) => {
    if (href) router.push(href);
  };

  const addProductToCart = (event, product) => {
    event.preventDefault();
    event.stopPropagation();

    const cartId = String(product.id || product.slug || product.name);

    addItem({
      id: cartId,
      image: product.image || "",
      name: product.name || "Sản phẩm Roborock",
      sku: getProductSku(product),
      price: getProductNumericPrice(product),
      qty: 1,
      active: true,
    });

    setRecentlyAddedId(cartId);
    window.clearTimeout(addProductToCart.timeoutId);
    addProductToCart.timeoutId = window.setTimeout(() => {
      setRecentlyAddedId((currentId) => (currentId === cartId ? null : currentId));
    }, 1800);
  };

  const changePage = (event, nextPage) => {
    event.preventDefault();
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;

    setPageSelection({ signature: querySignature, page: nextPage });
    document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading && !products.length) {
    return <AppRouteLoading variant="customer" fullscreen />;
  }

  return (
    <section className={styles.catalogSection} data-product-catalog>
      <div className={styles.collectionWrapper}>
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
                  <li key={sub.slug || sub.label} className={styles.subcollectionItem}>
                    {i > 0 && <span className={styles.subcollectionDivider} aria-hidden="true" />}
                    <a
                      href={sub.slug ? `/products/${sub.slug}#product-grid` : "#product-grid"}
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

        {trimmedQuery && (
          <div className={styles.searchSummary}>
            <p className={styles.searchEyebrow}>Kết quả tìm kiếm</p>
            <h2 className={styles.searchTitle}>
              {`${totalProducts} sản phẩm phù hợp với "${displayQuery}"`}
            </h2>
          </div>
        )}

        {loading && (
          <div className={styles.noResults}>
            <h3>Đang tải sản phẩm</h3>
            <p>Danh sách đang được lấy từ API.</p>
          </div>
        )}

        {error && (
          <div className={styles.noResults}>
            <h3>Không tải được sản phẩm</h3>
            <p>Vui lòng kiểm tra API sản phẩm.</p>
          </div>
        )}

        {!loading && !error && !products.length && (
          <div className={styles.noResults}>
            <h3>Chưa có sản phẩm</h3>
            <p>API chưa trả về sản phẩm phù hợp để hiển thị.</p>
          </div>
        )}

        {!!products.length && (
          <div className={styles.productGrid} id="product-grid" aria-label="Danh sách sản phẩm">
            {products.map((product) => {
              const swatches = getProductSwatches(product);
              const cartId = String(product.id || product.slug || product.name);
              const isRecentlyAdded = recentlyAddedId === cartId;

              return (
                <article
                  key={cartId}
                  className={styles.productCard}
                  role={product.href ? "link" : undefined}
                  tabIndex={product.href ? 0 : undefined}
                  onClick={() => openProduct(product.href)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openProduct(product.href);
                    }
                  }}
                >
                  <div className={styles.cardMedia}>
                    <div className={styles.cardImageWrapper}>
                      {product.image ? (
                        <img className={styles.cardImage} src={product.image} alt={product.name || "Sản phẩm Roborock"} />
                      ) : null}
                    </div>
                    {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
                  </div>

                  <div className={styles.cardContent}>
                    <div className={styles.cardTop}>
                      <p className={styles.cardVendor}>{product.vendor || "Roborock Vietnam"}</p>
                    </div>
                    <div className={styles.cardDetails}>
                      <h3 className={styles.cardName}>{product.name}</h3>
                      <span className={styles.cardPrice}>{product.price}</span>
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
                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={`${styles.addCartButton}${isRecentlyAdded ? ` ${styles.addCartButtonAdded}` : ""}`}
                        onClick={(event) => addProductToCart(event, product)}
                      >
                        {isRecentlyAdded ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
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
        )}
      </div>
    </section>
  );
}

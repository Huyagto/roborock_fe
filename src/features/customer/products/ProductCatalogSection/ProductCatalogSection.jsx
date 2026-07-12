"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import { customerApi } from "@/features/customer/api/customerApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import CatalogProductCard from "./CatalogProductCard";
import CatalogFilterDrawer from "./CatalogFilterDrawer";
import styles from "./ProductCatalogSection.module.css";
import {
  CATEGORY_API_SLUGS,
  SORT_OPTIONS,
  belongsToCollection,
  getProductNumericPrice,
  getProductSku,
  getSubcollections,
  mapCatalogProduct,
  sortProducts,
} from "./catalogViewModel";

function FilterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M2.25 4.5H15.75M4.5 9H13.5M6.75 13.5H11.25" stroke="#343538" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="6" cy="4.5" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" />
      <circle cx="12" cy="9" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" />
    </svg>
  );
}

function ChevronIcon({ open = false }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      style={{ transform: open ? "rotate(180deg)" : "none" }}
    >
      <path d="M2 4L6 8L10 4" stroke="#343538" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M5.5 5.5L16.5 16.5M16.5 5.5L5.5 16.5" stroke="#343538" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function ProductCatalogSection({
  categorySlug,
  productSlug,
  searchQuery = "",
  initialProduct = null,
  initialProducts = null,
} = {}) {
  const router = useRouter();
  const { addItem } = useCart();
  const activeSlug = categorySlug || productSlug || initialProduct?.category?.slug || "robot-hut-bui";
  const apiCategorySlug = CATEGORY_API_SLUGS[activeSlug] || activeSlug;
  const trimmedQuery = searchQuery.trim();
  const querySignature = `${apiCategorySlug}:${trimmedQuery}`;
  const [pageSelection, setPageSelection] = useState({ signature: querySignature, page: 1 });
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [loading, setLoading] = useState(!initialProduct && !initialProducts?.length);
  const [error, setError] = useState(null);
  const [allProducts, setAllProducts] = useState(() => {
    if (initialProducts?.length) {
      return initialProducts.map((product) => mapCatalogProduct(product.source || product, apiCategorySlug));
    }

    return initialProduct ? [mapCatalogProduct(initialProduct, apiCategorySlug)] : [];
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [selectedVariant, setSelectedVariant] = useState("all");
  const [sortValue, setSortValue] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });
  const [appliedPrice, setAppliedPrice] = useState({ min: 0, max: 0 });

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      if (initialProducts?.length) {
        const mappedProducts = initialProducts.map((product) => mapCatalogProduct(product.source || product, apiCategorySlug));
        const prices = mappedProducts.map((product) => product.numericPrice).filter((price) => price > 0);
        const nextRange = {
          min: prices.length ? Math.min(...prices) : 0,
          max: prices.length ? Math.max(...prices) : 0,
        };

        setAllProducts(mappedProducts);
        setPriceRange(nextRange);
        setAppliedPrice(nextRange);
        setLoading(false);
        return;
      }

      if (initialProduct) {
        setAllProducts([mapCatalogProduct(initialProduct, apiCategorySlug)]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const productData = await customerApi.listProducts({
          limit: 100,
          status: "ACTIVE",
          search: trimmedQuery || undefined,
        });

        if (cancelled) return;

        const mappedProducts = productData
          .map((product) => mapCatalogProduct(product, apiCategorySlug))
          .filter((product) => belongsToCollection(product, apiCategorySlug));
        const prices = mappedProducts.map((product) => product.numericPrice).filter((price) => price > 0);
        const nextRange = {
          min: prices.length ? Math.min(...prices) : 0,
          max: prices.length ? Math.max(...prices) : 0,
        };

        setAllProducts(mappedProducts);
        setPriceRange(nextRange);
        setAppliedPrice(nextRange);
        setSelectedGroup("all");
        setSelectedVariant("all");
        setSortValue("featured");
        setInStockOnly(false);
      } catch (nextError) {
        if (cancelled) return;
        setAllProducts([]);
        setError(nextError);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [apiCategorySlug, initialProduct, initialProducts, trimmedQuery]);

  const subcollections = useMemo(
    () => getSubcollections(allProducts, apiCategorySlug, trimmedQuery),
    [allProducts, apiCategorySlug, trimmedQuery],
  );

  const variantOptions = useMemo(() => {
    const set = new Set();
    allProducts.forEach((product) => {
      product.availableVariants.forEach((variant) => set.add(variant));
    });
    return Array.from(set).sort((left, right) => left.localeCompare(right, "vi"));
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const nextProducts = allProducts.filter((product) => {
      if (selectedGroup !== "all" && product.rawFamilyKey !== selectedGroup) return false;
      if (selectedVariant !== "all" && !product.availableVariants.includes(selectedVariant)) return false;
      if (inStockOnly && product.rawStatus !== "ACTIVE") return false;
      if (product.numericPrice < appliedPrice.min || product.numericPrice > appliedPrice.max) return false;
      return true;
    });

    return sortProducts(nextProducts, sortValue);
  }, [allProducts, appliedPrice.max, appliedPrice.min, inStockOnly, selectedGroup, selectedVariant, sortValue]);

  const page = pageSelection.signature === querySignature ? pageSelection.page : 1;
  const pageSize = initialProduct ? 1 : 12;
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / pageSize);
  const currentPage = Math.min(page, totalPages || 1);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const displayQuery = trimmedQuery || searchQuery;

  const openProduct = (href) => {
    if (!href) return;
    setIsNavigating(true);
    router.push(href);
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

  return (
    <>
      {isNavigating ? <AppRouteLoading variant="customer" fullscreen /> : null}
      <CatalogFilterDrawer appliedPrice={appliedPrice} ChevronIcon={ChevronIcon} CloseIcon={CloseIcon} filteredProducts={filteredProducts} filterOpen={filterOpen} inStockOnly={inStockOnly} priceRange={priceRange} querySignature={querySignature} selectedVariant={selectedVariant} setAppliedPrice={setAppliedPrice} setFilterOpen={setFilterOpen} setInStockOnly={setInStockOnly} setPageSelection={setPageSelection} setPriceRange={setPriceRange} setSelectedVariant={setSelectedVariant} setSortValue={setSortValue} sortValue={sortValue} variantOptions={variantOptions} />

      <section className={styles.catalogSection} data-product-catalog>
        <div className={styles.collectionWrapper}>
          <div className={styles.topbarContainer} data-product-catalog-bar>
            <div className={styles.topbarDivider} />

            <div className={styles.topbar}>
              <button className={styles.filterButton} type="button" onClick={() => setFilterOpen(true)}>
                <FilterIcon />
                <span className={styles.filterButtonLabel}>Hiện bộ lọc</span>
              </button>

              <nav className={styles.subcollectionNav} aria-label="Dòng sản phẩm">
                <ul className={styles.subcollectionList}>
                  {subcollections.map((sub, index) => (
                    <li key={sub.key} className={styles.subcollectionItem}>
                      {index > 0 && <span className={styles.subcollectionDivider} aria-hidden="true" />}
                      <button
                        type="button"
                        className={`${styles.subcollectionLink}${selectedGroup === sub.key ? ` ${styles.subcollectionLinkActive}` : ""}`}
                        onClick={() => {
                          setSelectedGroup(sub.key);
                          setPageSelection({ signature: querySignature, page: 1 });
                        }}
                      >
                        {sub.label}
                        <sup className={styles.subcollectionCount}>{sub.count}</sup>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className={styles.sortWrapper}>
                <span className={styles.sortLabel}>Sắp xếp theo:</span>
                <button className={styles.sortButton} type="button" onClick={() => setFilterOpen(true)}>
                  {SORT_OPTIONS.find((option) => option.value === sortValue)?.label || "Bán chạy nhất"}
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

          {!loading && !error && !filteredProducts.length && (
            <div className={styles.noResults}>
              <h3>Chưa có sản phẩm phù hợp</h3>
              <p>Hãy thử nới bộ lọc, chọn nhóm khác hoặc điều chỉnh khoảng giá.</p>
            </div>
          )}

          {!!paginatedProducts.length && (
            <div className={styles.productGrid} id="product-grid" aria-label="Danh sách sản phẩm">
              {paginatedProducts.map((product) => {
                const cartId = String(product.id || product.slug || product.name);
                return (
                  <CatalogProductCard
                    key={cartId}
                    product={product}
                    isRecentlyAdded={recentlyAddedId === cartId}
                    onAddToCart={addProductToCart}
                    onOpen={openProduct}
                  />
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
    </>
  );
}


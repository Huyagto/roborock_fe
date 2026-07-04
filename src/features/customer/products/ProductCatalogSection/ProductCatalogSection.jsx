"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppRouteLoading from "@/components/loading/AppRouteLoading";
import { customerApi } from "@/features/customer/api/customerApi";
import { mapProduct, normalizeSearchText } from "@/features/customer/api/customerData";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import styles from "./ProductCatalogSection.module.css";

const CATEGORY_API_SLUGS = {
  "may-hut-bui-lau-nha": "may-hut-bui",
};

const CATEGORY_ROUTE_SLUGS = {
  "may-hut-bui": "may-hut-bui-lau-nha",
};

const CATEGORY_COLLECTION_TYPES = {
  "robot-hut-bui": "robot",
  "may-hut-bui": "vacuum",
  "may-hut-bui-lau-nha": "vacuum",
};

const CATEGORY_LABELS = {
  "robot-hut-bui": "Tất cả Robot hút bụi",
  "may-hut-bui": "Tất cả Máy hút bụi lau nhà",
  "may-hut-bui-lau-nha": "Tất cả Máy hút bụi lau nhà",
};

const PRODUCT_FAMILIES = [
  { key: "saros", label: "Saros Series" },
  { key: "qrevo", label: "Qrevo Series" },
  { key: "q-series", label: "Q Series" },
  { key: "s8", label: "S8 Series" },
  { key: "f25", label: "F25 Series" },
  { key: "flexi", label: "Flexi Series" },
  { key: "dyad", label: "Dyad Series" },
  { key: "h-series", label: "H Series" },
  { key: "accessories", label: "Phụ kiện" },
];

const SORT_OPTIONS = [
  { value: "featured", label: "Bán chạy nhất" },
  { value: "price-asc", label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
  { value: "name-asc", label: "Tên A-Z" },
];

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

  const colorMap = {
    black: "Đen",
    "jet black": "Đen",
    white: "Trắng",
    "off white": "Trắng kem",
    gray: "Xám",
    grey: "Xám",
    silver: "Bạc",
    gold: "Vàng",
    "rose gold": "Vàng hồng",
    blue: "Xanh dương",
    navy: "Xanh navy",
    green: "Xanh lá",
    red: "Đỏ",
    pink: "Hồng",
    purple: "Tím",
    brown: "Nâu",
    beige: "Be",
  };

  return colorMap[lookupKey] || normalizedValue;
}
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
        label: normalizeColorLabel(variant.colorName || variant.name || variant.colorHex),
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
      `${mapped.name || ""} ${mapped.vendor || ""} ${mapped.categoryName || ""} ${product.category?.name || ""}`,
    ),
    rawFamilyKey: resolveFamilyKey(product),
    availableVariants: getAvailableVariants(product),
    numericPrice: getProductNumericPrice(product),
    rawStatus: product.status || "ACTIVE",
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

function getAvailableVariants(product) {
  const source = product.source || product;
  const variants = Array.isArray(source.variants) ? source.variants : [];

  return variants
    .map((variant) => normalizeColorLabel(variant.colorName))
    .filter((variant) => variant && variant !== "Tiêu chuẩn");
}

function normalizeKey(value) {
  return normalizeSearchText(value).replace(/[^a-z0-9]+/g, "-");
}

function isAccessoryProduct(product) {
  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);
  return [
    "phu-kien",
    "phụ-kiện",
    "phu kien",
    "thay-the",
    "thay the",
    "loi-loc",
    "lõi-lọc",
    "choi",
    "chổi",
    "gie",
    "giẻ",
    "nuoc-lau",
    "nước-lau",
    "combo",
  ].some((token) => haystack.includes(normalizeKey(token)));
}

function getCollectionType(categorySlug) {
  return CATEGORY_COLLECTION_TYPES[categorySlug] || "robot";
}

function getAccessoryCollectionType(product) {
  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");

  if (normalizedCategorySlug === "dung-dich") return "robot";
  if (
    haystack.includes("f25") ||
    haystack.includes("flexi") ||
    haystack.includes("dyad") ||
    haystack.includes("h60") ||
    haystack.includes(" h5") ||
    haystack.endsWith("h5")
  ) {
    return "vacuum";
  }
  if (
    haystack.includes("saros") ||
    haystack.includes("qrevo") ||
    haystack.includes("s8") ||
    haystack.includes("q8") ||
    haystack.includes("q7") ||
    haystack.includes("q5") ||
    haystack.includes("q-series")
  ) {
    return "robot";
  }

  return normalizedCategorySlug === "may-hut-bui" ? "vacuum" : "robot";
}

function belongsToCollection(product, categorySlug) {
  const collectionType = getCollectionType(categorySlug);
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");
  const familyKey = resolveFamilyKey(product);

  if (familyKey === "accessories") {
    return getAccessoryCollectionType(product) === collectionType;
  }

  if (collectionType === "robot") {
    return (
      normalizedCategorySlug === "robot-hut-bui" ||
      normalizedCategorySlug === "dung-dich" ||
      familyKey === "saros" ||
      familyKey === "qrevo" ||
      familyKey === "q-series" ||
      familyKey === "s8"
    );
  }

  return (
    normalizedCategorySlug === "may-hut-bui" ||
    familyKey === "f25" ||
    familyKey === "flexi" ||
    familyKey === "dyad" ||
    familyKey === "h-series"
  );
}

function resolveFamilyKey(product) {
  if (isAccessoryProduct(product)) return "accessories";

  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);

  if (haystack.includes("saros")) return "saros";
  if (haystack.includes("qrevo")) return "qrevo";
  if (haystack.includes("s8")) return "s8";
  if (haystack.includes("q8") || haystack.includes("q7") || haystack.includes("q5") || haystack.includes("q-series")) return "q-series";
  if (haystack.includes("f25")) return "f25";
  if (haystack.includes("flexi")) return "flexi";
  if (haystack.includes("dyad")) return "dyad";
  if (haystack.includes("h60") || haystack.includes(" h5") || haystack.endsWith("h5")) return "h-series";

  return "all";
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

function getSubcollections(products, apiCategorySlug, trimmedQuery) {
  const counts = products.reduce((accumulator, product) => {
    accumulator.all += 1;
    if (product.rawFamilyKey && product.rawFamilyKey !== "all") {
      accumulator[product.rawFamilyKey] = (accumulator[product.rawFamilyKey] || 0) + 1;
    }
    return accumulator;
  }, { all: 0 });

  const baseLabel =
    trimmedQuery
      ? "Tất cả kết quả"
      : CATEGORY_LABELS[apiCategorySlug] || products[0]?.categoryName || "Tất cả sản phẩm";

  const groups = [
    {
      key: "all",
      slug: getRouteCategorySlug(apiCategorySlug),
      label: baseLabel,
      count: counts.all || products.length,
    },
    ...PRODUCT_FAMILIES.filter((family) => counts[family.key]).map((family) => ({
      key: family.key,
      slug: null,
      label: family.label,
      count: counts[family.key],
    })),
  ];

  return groups;
}

function sortProducts(products, sortValue) {
  const nextProducts = [...products];

  switch (sortValue) {
    case "price-asc":
      nextProducts.sort((left, right) => left.numericPrice - right.numericPrice);
      break;
    case "price-desc":
      nextProducts.sort((left, right) => right.numericPrice - left.numericPrice);
      break;
    case "name-asc":
      nextProducts.sort((left, right) => left.name.localeCompare(right.name, "vi"));
      break;
    default:
      nextProducts.sort((left, right) => {
        const leftVariants = left.availableVariants.length;
        const rightVariants = right.availableVariants.length;
        return rightVariants - leftVariants || left.name.localeCompare(right.name, "vi");
      });
  }

  return nextProducts;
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
      {filterOpen ? (
        <div className={styles.filterOverlay} role="presentation" onClick={() => setFilterOpen(false)}>
          <aside
            className={styles.filterDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.filterHeader}>
              <h2 className={styles.filterTitle}>Bộ lọc</h2>
              <button type="button" className={styles.filterCloseButton} onClick={() => setFilterOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <div className={styles.filterBody}>
              <section className={styles.filterSection}>
                <label className={styles.filterControlLabel} htmlFor="catalog-sort-select">
                  Sắp xếp theo
                </label>
                <div className={styles.filterSelectWrap}>
                  <select
                    id="catalog-sort-select"
                    className={styles.filterSelect}
                    value={sortValue}
                    onChange={(event) => {
                      setSortValue(event.target.value);
                      setPageSelection({ signature: querySignature, page: 1 });
                    }}
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className={styles.filterSelectIcon}>
                    <ChevronIcon />
                  </span>
                </div>
              </section>

              <section className={styles.filterInlineSection}>
                <span className={styles.filterInlineLabel}>Còn hàng</span>
                <button
                  type="button"
                  className={`${styles.toggleButton}${inStockOnly ? ` ${styles.toggleButtonActive}` : ""}`}
                  aria-pressed={inStockOnly}
                  onClick={() => {
                    setInStockOnly((currentValue) => !currentValue);
                    setPageSelection({ signature: querySignature, page: 1 });
                  }}
                >
                  <span className={styles.toggleThumb} />
                </button>
              </section>

              <section className={styles.filterSection}>
                <div className={styles.filterSectionHeading}>
                  <span>Price</span>
                </div>
                <div className={styles.rangeInputs}>
                  <label className={styles.priceInputWrap}>
                    <span>₫</span>
                    <input
                      type="number"
                      value={priceRange.min}
                      min={0}
                      max={priceRange.max}
                      onChange={(event) =>
                        setPriceRange((currentRange) => ({
                          ...currentRange,
                          min: Math.min(Number(event.target.value) || 0, currentRange.max),
                        }))
                      }
                    />
                  </label>
                  <span className={styles.rangeDivider}>đến</span>
                  <label className={styles.priceInputWrap}>
                    <span>₫</span>
                    <input
                      type="number"
                      value={priceRange.max}
                      min={priceRange.min}
                      onChange={(event) =>
                        setPriceRange((currentRange) => ({
                          ...currentRange,
                          max: Math.max(Number(event.target.value) || 0, currentRange.min),
                        }))
                      }
                    />
                  </label>
                </div>
              </section>

              {variantOptions.length ? (
                <section className={styles.filterSection}>
                  <div className={styles.filterSectionHeading}>
                    <span>Phiên bản</span>
                  </div>
                  <div className={styles.chipGroup}>
                    <button
                      type="button"
                      className={`${styles.filterChip}${selectedVariant === "all" ? ` ${styles.filterChipActive}` : ""}`}
                      onClick={() => {
                        setSelectedVariant("all");
                        setPageSelection({ signature: querySignature, page: 1 });
                      }}
                    >
                      Tất cả
                    </button>
                    {variantOptions.map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        className={`${styles.filterChip}${selectedVariant === variant ? ` ${styles.filterChipActive}` : ""}`}
                        onClick={() => {
                          setSelectedVariant(variant);
                          setPageSelection({ signature: querySignature, page: 1 });
                        }}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <div className={styles.filterFooter}>
              <button
                type="button"
                className={styles.filterResetButton}
                onClick={() => {
                  setSelectedVariant("all");
                  setSortValue("featured");
                  setInStockOnly(false);
                  setPriceRange(appliedPrice);
                  setPageSelection({ signature: querySignature, page: 1 });
                }}
              >
                Đặt lại
              </button>
              <button
                type="button"
                className={styles.filterApplyButton}
                onClick={() => {
                  setAppliedPrice(priceRange);
                  setPageSelection({ signature: querySignature, page: 1 });
                  setFilterOpen(false);
                }}
              >
                Xem kết quả ({filteredProducts.length})
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      <section className={styles.catalogSection} data-product-catalog>
        <div className={styles.collectionWrapper}>
          <div className={styles.topbarContainer} data-product-catalog-bar>
            <div className={styles.topbarDivider} />

            <div className={styles.topbar}>
              <button className={styles.filterButton} type="button" onClick={() => setFilterOpen(true)}>
                <FilterIcon />
                <span className={styles.filterButtonLabel}>Hiện bộ lọc</span>
              </button>

              <nav className={styles.subcollectionNav} aria-label="DÃ²ng sáº£n pháº©m">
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
                {`${totalProducts} sáº£n pháº©m phÃ¹ há»£p vá»›i "${displayQuery}"`}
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
                        <h3 className={styles.cardName} title={product.name}>
                          {product.name}
                        </h3>
                        <span className={styles.cardPrice} title={product.price}>
                          {product.price}
                        </span>
                      </div>
                      <div className={styles.cardBottom}>
                        <ul className={styles.swatchList} aria-label="Màu sắc">
                          {swatches.map((swatch, index) => (
                            <li key={`${swatch.color}-${index}`} className={styles.swatchItem}>
                              <span
                                className={`${styles.swatch}${index === 0 ? ` ${styles.swatchSelected}` : ""}`}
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
    </>
  );
}


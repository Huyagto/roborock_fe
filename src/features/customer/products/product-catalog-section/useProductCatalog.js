import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { listProducts } from "@/features/customer/products/api/productApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import { normalizeSearchText } from "@/features/customer/products/model/productMappingPrimitives";
import {
  CATEGORY_API_SLUGS,
  belongsToCatalogUniverse,
  belongsToCollection,
  getProductNumericPrice,
  getProductSku,
  getSubcollections,
  mapCatalogProduct,
  normalizeProductGroup,
  sortProducts,
} from "./catalogViewModel";

function getPriceRange(products) {
  const prices = products.map((product) => product.numericPrice).filter((price) => price > 0);
  return { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 };
}

export default function useProductCatalog({ categorySlug, productSlug, searchQuery = "", initialGroup = "all", initialProduct, initialProducts }) {
  const router = useRouter();
  const { addItem } = useCart();
  const feedbackTimerRef = useRef(null);
  const collectionScoped = Boolean(categorySlug || productSlug);
  const activeSlug = categorySlug || productSlug || initialProduct?.category?.slug || "robot-hut-bui";
  const apiCategorySlug = CATEGORY_API_SLUGS[activeSlug] || activeSlug;
  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = normalizeSearchText(trimmedQuery);
  const routeGroup = normalizeProductGroup(initialGroup);
  const querySignature = `${apiCategorySlug}:${trimmedQuery}:${routeGroup}`;
  const [pageSelection, setPageSelection] = useState({ signature: querySignature, page: 1 });
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [loading, setLoading] = useState(!initialProduct && !initialProducts?.length);
  const [error, setError] = useState(null);
  const [allProducts, setAllProducts] = useState(() => {
    if (initialProducts?.length) {
      const mapped = initialProducts.map((product) => mapCatalogProduct(product.source || product, apiCategorySlug));
      return collectionScoped ? mapped.filter((product) => belongsToCatalogUniverse(product, apiCategorySlug)) : mapped;
    }
    return initialProduct ? [mapCatalogProduct(initialProduct, apiCategorySlug)] : [];
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [groupSelection, setGroupSelection] = useState(() => ({ routeGroup, value: routeGroup }));
  const selectedGroup = groupSelection.routeGroup === routeGroup ? groupSelection.value : routeGroup;
  const [selectedVariant, setSelectedVariant] = useState("all");
  const [sortValue, setSortValue] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });
  const [appliedPrice, setAppliedPrice] = useState({ min: 0, max: 0 });

  useEffect(() => () => window.clearTimeout(feedbackTimerRef.current), []);

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      if (initialProducts?.length) {
        const mapped = initialProducts.map((product) => mapCatalogProduct(product.source || product, apiCategorySlug));
        const collectionProducts = collectionScoped
          ? mapped.filter((product) => belongsToCatalogUniverse(product, apiCategorySlug))
          : mapped;
        const range = getPriceRange(collectionProducts);
        setAllProducts(collectionProducts);
        setPriceRange(range);
        setAppliedPrice(range);
        setLoading(false);
        return;
      }
      if (initialProduct) {
        const mapped = [mapCatalogProduct(initialProduct, apiCategorySlug)];
        const range = getPriceRange(mapped);
        setAllProducts(mapped);
        setPriceRange(range);
        setAppliedPrice(range);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await listProducts({ limit: 100, status: "ACTIVE", search: trimmedQuery || undefined });
        if (cancelled) return;
        const mapped = data
          .map((product) => mapCatalogProduct(product, apiCategorySlug))
          .filter((product) => belongsToCatalogUniverse(product, apiCategorySlug));
        const range = getPriceRange(mapped);
        setAllProducts(mapped);
        setPriceRange(range);
        setAppliedPrice(range);
        setGroupSelection({ routeGroup, value: routeGroup });
        setSelectedVariant("all");
        setSortValue("featured");
        setInStockOnly(false);
      } catch (nextError) {
        if (!cancelled) {
          setAllProducts([]);
          setError(nextError);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadProducts();
    return () => { cancelled = true; };
  }, [apiCategorySlug, collectionScoped, initialProduct, initialProducts, routeGroup, trimmedQuery]);

  const subcollections = useMemo(
    () => getSubcollections(allProducts, apiCategorySlug, trimmedQuery, collectionScoped),
    [allProducts, apiCategorySlug, collectionScoped, trimmedQuery],
  );
  const variantOptions = useMemo(() => {
    const variants = new Set();
    allProducts.forEach((product) => product.availableVariants.forEach((variant) => variants.add(variant)));
    return Array.from(variants).sort((left, right) => left.localeCompare(right, "vi"));
  }, [allProducts]);
  const filteredProducts = useMemo(() => sortProducts(allProducts.filter((product) => {
    if (normalizedQuery && !product.searchText.includes(normalizedQuery)) return false;
    if (collectionScoped && selectedGroup === "all" && !belongsToCollection(product, apiCategorySlug)) return false;
    if (selectedGroup !== "all" && product.rawFamilyKey !== selectedGroup) return false;
    if (selectedVariant !== "all" && !product.availableVariants.includes(selectedVariant)) return false;
    if (inStockOnly && product.rawStatus !== "ACTIVE") return false;
    return product.numericPrice >= appliedPrice.min && product.numericPrice <= appliedPrice.max;
  }), sortValue), [allProducts, apiCategorySlug, appliedPrice, collectionScoped, inStockOnly, normalizedQuery, selectedGroup, selectedVariant, sortValue]);

  const page = pageSelection.signature === querySignature ? pageSelection.page : 1;
  const pageSize = initialProduct ? 1 : 12;
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / pageSize);
  const currentPage = Math.min(page, totalPages || 1);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function setSelectedGroup(nextGroup) {
    setGroupSelection({ routeGroup, value: normalizeProductGroup(nextGroup) });
  }

  function openProduct(href) {
    if (!href) return;
    setIsNavigating(true);
    router.push(href);
  }

  function addProductToCart(event, product) {
    event.preventDefault();
    event.stopPropagation();
    const cartId = String(product.id || product.slug || product.name);
    addItem({ id: cartId, image: product.image || "", name: product.name || "Sản phẩm Roborock", sku: getProductSku(product), price: getProductNumericPrice(product), qty: 1, active: true });
    setRecentlyAddedId(cartId);
    window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setRecentlyAddedId((current) => current === cartId ? null : current), 1800);
  }

  function changePage(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setPageSelection({ signature: querySignature, page: nextPage });
    document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return {
    appliedPrice, changePage, currentPage, error, filterOpen, filteredProducts, inStockOnly,
    isNavigating, loading, paginatedProducts, pageNumbers: Array.from({ length: totalPages }, (_, index) => index + 1),
    priceRange, querySignature, recentlyAddedId, selectedGroup, selectedVariant, sortValue,
    subcollections, totalPages, totalProducts, trimmedQuery, variantOptions, addProductToCart,
    openProduct, setAppliedPrice, setFilterOpen, setInStockOnly, setPageSelection, setPriceRange,
    setSelectedGroup, setSelectedVariant, setSortValue,
  };
}

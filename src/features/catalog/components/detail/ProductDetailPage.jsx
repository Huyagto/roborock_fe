"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProduct, useProducts } from "@/features/catalog/logic/hooks/useProductData";
import { formatPrice } from "@/shared/lib/formatters";
import { useCart } from "@/features/cart/logic/hooks/useCart";
import { buildFeatureStory, normalizeSpecItem } from "../../logic/detail/productDetailViewModel";
import ProductDetailView from "../../ui/detail/ProductDetailView";
import styles from "../../styles/detail/ProductDetailPage.module.css";

const THUMB_COLLAPSED_COUNT = 4;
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
  const { data: relatedProductData, status: relatedStatus } = useProducts(relatedQuery, initialRelatedProducts);

  const galleryImages = product?.images || [];
  const relatedItems = useMemo(
    () => (Array.isArray(relatedProductData) ? relatedProductData : [])
      .filter((item) => item.slug !== product?.slug)
      .slice(0, 4),
    [product?.slug, relatedProductData],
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

  const currentImage =
    (resolvedState.activeImage >= 0 ? galleryImages[resolvedState.activeImage]?.url : null) ||
    selectedVariant?.thumbnail ||
    product.heroImage;
  const displayedPrice = formatPrice(
    selectedVariant?.priceOnline ?? product.rawPrice ?? product.source?.priceOnline ?? 0,
  );
  const warrantyLabel = Number(product.warrantyMonths) > 0
    ? `Bảo hành chính hãng ${product.warrantyMonths} tháng`
    : "Sản phẩm không áp dụng bảo hành";
  const featurePreview = [
    warrantyLabel,
    ...(Array.isArray(product.features) ? product.features.filter(Boolean) : []),
  ].slice(0, 3);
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

  return <ProductDetailView canExpandThumbs={canExpandThumbs} currentImage={currentImage} detailStoryBlocks={detailStoryBlocks} detailsRef={detailsRef} displayedPrice={displayedPrice} featurePreview={featurePreview} galleryImages={galleryImages} handleAddToCart={handleAddToCart} handleThumbnailSelect={handleThumbnailSelect} handleVariantChange={handleVariantChange} isNavigating={isNavigating} isSubmittingCart={isSubmittingCart} navigateTo={navigateTo} product={product} relatedItems={relatedItems} relatedStatus={relatedStatus} resolvedState={resolvedState} scrollToDetails={scrollToDetails} selectedVariant={selectedVariant} shareLinks={shareLinks} specificationItems={specificationItems} togglePanel={togglePanel} toggleThumbExpansion={toggleThumbExpansion} variantOptions={variantOptions} visibleThumbnails={visibleThumbnails} />;
}

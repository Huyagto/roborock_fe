import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import ProductDetailHero from "./ProductDetailHero";
import { ProductDetails, ProductStory, RelatedProducts } from "./ProductDetailSections";

export default function ProductDetailView(props) {
  const { product, resolvedState } = props;
  const gallery = {
    canExpandThumbs: props.canExpandThumbs,
    currentImage: props.currentImage,
    images: props.galleryImages,
    state: resolvedState,
    visibleThumbnails: props.visibleThumbnails,
    onNavigate: props.navigateTo,
    onSelect: props.handleThumbnailSelect,
    onToggleExpansion: props.toggleThumbExpansion,
  };
  const purchase = {
    displayedPrice: props.displayedPrice,
    featurePreview: props.featurePreview,
    isSubmitting: props.isSubmittingCart,
    selectedVariant: props.selectedVariant,
    selectedVariantIndex: resolvedState.selectedVariantIndex,
    shareLinks: props.shareLinks,
    variants: props.variantOptions,
    onAddToCart: props.handleAddToCart,
    onScrollToDetails: props.scrollToDetails,
    onVariantChange: props.handleVariantChange,
  };

  return <>
    {props.isNavigating ? <AppRouteLoading variant="customer" fullscreen /> : null}
    <ProductDetailHero product={product} gallery={gallery} purchase={purchase} />
    <ProductDetails detailsRef={props.detailsRef} product={product} specificationItems={props.specificationItems} openPanel={resolvedState.openPanel} onTogglePanel={props.togglePanel} />
    <ProductStory product={product} blocks={props.detailStoryBlocks} />
    <RelatedProducts items={props.relatedItems} status={props.relatedStatus} onNavigate={props.navigateTo} />
  </>;
}

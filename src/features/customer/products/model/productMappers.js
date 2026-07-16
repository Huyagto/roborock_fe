import { formatPrice, getImageUrl, slugify } from "./productMappingPrimitives";

function imageDisplayRank(image) {
  const role = String(image.role || "").toUpperCase();
  const isThumbnail = role === "THUMBNAIL";
  const maxSide = Math.max(Number(image.width) || 0, Number(image.height) || 0);
  const isTinyThumbnail = isThumbnail && maxSide > 0 && maxSide < 240;

  if (!isThumbnail && image.isPrimary) return 0;
  if (!isThumbnail) return 1;
  if (image.isPrimary) return 2;
  if (isTinyThumbnail) return 3;
  return 3;
}

export function getProductImages(product) {
  const images = [
    ...(Array.isArray(product?.productImages) ? product.productImages : []),
    ...(Array.isArray(product?.images) ? product.images : []),
  ]
    .map((image) => ({
      url: image.imageUrl || image.url || image.src || "",
      alt: image.alt || product?.name || product?.title || "",
      isPrimary: Boolean(image.isPrimary),
      role: image.role || "",
      width: image.width,
      height: image.height,
      sortOrder: Number(image.sortOrder || 0),
    }))
    .filter((image) => image.url)
    .sort((a, b) => imageDisplayRank(a) - imageDisplayRank(b) || a.sortOrder - b.sortOrder);

  const fallback = getImageUrl(product);
  return images.length ? images : fallback ? [{ url: fallback, alt: product?.name || product?.title || "" }] : [];
}

export function mapProduct(product) {
  const images = getProductImages(product);
  const productSlug = String(product.slug || "").trim() || slugify(product.name || product.title || product.id);
  const categorySlug =
    String(product.category?.slug || product.categorySlug || "").trim() ||
    slugify(product.category?.name || "robot-hut-bui");

  return {
    id: product.id,
    slug: productSlug,
    name: product.name || product.title || "Sản phẩm",
    vendor: product.vendor || product.brand || "Roborock Vietnam",
    price: formatPrice(product.priceOnline ?? product.price ?? product.salePrice),
    rawPrice: product.priceOnline ?? product.price ?? product.salePrice,
    badge: product.badge || (product.isFeatured ? "Nổi bật" : ""),
    categorySlug,
    categoryName: product.category?.name || product.categoryName || "",
    description: product.shortDescription || product.description || "",
    warrantyMonths: Number(product.warrantyMonths ?? 24),
    image: images[0]?.url || "",
    images,
    href: `/products/${categorySlug}/${productSlug}`,
    colors: Array.isArray(product.swatches) && product.swatches.length ? product.swatches : ["#000"],
    source: product,
  };
}

export function mapProductDetail(product) {
  const mapped = mapProduct(product);
  const source = product || {};
  const detailImages = mapped.images.filter((image, index) => {
    const role = String(image.role || "").toUpperCase();
    return role === "DETAIL" || (role !== "THUMBNAIL" && index > 0);
  });

  return {
    ...mapped,
    shortDescription: source.shortDescription || mapped.description || "",
    fullDescription: source.description || "",
    brand: source.brand || mapped.vendor || "Roborock",
    badge: source.badge || mapped.badge || "",
    features: Array.isArray(source.features) ? source.features.filter(Boolean) : [],
    specifications: Array.isArray(source.specifications) ? source.specifications.filter(Boolean) : [],
    variants: Array.isArray(source.variants) ? source.variants : [],
    heroImage: mapped.images[0]?.url || mapped.image || "",
    detailImages,
  };
}

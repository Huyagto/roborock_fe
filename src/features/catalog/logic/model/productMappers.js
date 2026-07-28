import { formatPrice, getImageUrl, slugify } from "./productMappingPrimitives";
import { getProductImages as resolveProductImages } from "./productImageMapping";

export function getProductImages(product) {
  return resolveProductImages(product, getImageUrl(product));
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

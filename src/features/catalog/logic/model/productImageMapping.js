function imageDisplayRank(image) {
  const role = String(image.role || "").toUpperCase();
  const isThumbnail = role === "THUMBNAIL";
  const maxSide = Math.max(Number(image.width) || 0, Number(image.height) || 0);
  const isTinyThumbnail = isThumbnail && maxSide > 0 && maxSide < 240;

  // Cards must keep the image selected for their own product. Lifestyle gallery
  // images are only fallbacks and must never displace an explicit primary image.
  if (image.isPrimary) return 0;
  if (isThumbnail && !isTinyThumbnail) return 1;
  if (!isThumbnail) return 2;
  return 3;
}

export function getProductImages(product, fallbackUrl = "") {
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
    .sort((left, right) => (
      imageDisplayRank(left) - imageDisplayRank(right) ||
      left.sortOrder - right.sortOrder
    ));

  if (images.length) return images;
  return fallbackUrl
    ? [{ url: fallbackUrl, alt: product?.name || product?.title || "" }]
    : [];
}

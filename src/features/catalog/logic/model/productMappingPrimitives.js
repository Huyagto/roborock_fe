export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function slugify(value) {
  return normalizeSearchText(value)
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getImageUrl(item) {
  const images = [
    ...(Array.isArray(item?.productImages) ? item.productImages : []),
    ...(Array.isArray(item?.images) ? item.images : []),
  ];
  const primaryImage = images.find((image) => image?.isPrimary);
  const thumbnailImage = images.find(
    (image) => String(image?.role || "").toUpperCase() === "THUMBNAIL",
  );
  const fallbackImage = images[0];
  const imageUrl = (image) => image?.imageUrl || image?.url || image?.src || "";

  return (
    imageUrl(primaryImage) ||
    imageUrl(thumbnailImage) ||
    item?.primaryImage ||
    item?.thumbnail ||
    item?.thumbnailUrl ||
    item?.imageUrl ||
    item?.heroImageUrl ||
    item?.desktopImageUrl ||
    item?.mobileImageUrl ||
    item?.posterUrl ||
    item?.image ||
    imageUrl(fallbackImage) ||
    ""
  );
}
import { formatPrice } from "@/shared/lib/formatters";

export { formatPrice };

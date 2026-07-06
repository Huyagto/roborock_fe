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

export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "Liên hệ";
  return `${new Intl.NumberFormat("vi-VN").format(number)} đ`;
}

export function getImageUrl(item) {
  const galleryImage =
    item?.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    item?.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url ||
    item?.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    item?.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url;

  return (
    galleryImage ||
    item?.primaryImage ||
    item?.imageUrl ||
    item?.heroImageUrl ||
    item?.desktopImageUrl ||
    item?.mobileImageUrl ||
    item?.posterUrl ||
    item?.thumbnailUrl ||
    item?.thumbnail ||
    item?.image ||
    item?.images?.find((image) => image.isPrimary)?.url ||
    item?.images?.[0]?.url ||
    item?.productImages?.find((image) => image.isPrimary)?.url ||
    item?.productImages?.[0]?.url ||
    ""
  );
}

export function mapBranchToStore(branch) {
  return {
    name: branch?.name || branch?.title || "Roborock Store",
    address: branch?.address || branch?.fullAddress || "",
    hours: branch?.openingHours || branch?.hours || "",
    phone: branch?.phone || branch?.hotline || "",
    city: branch?.city || branch?.province || "",
    district: branch?.district || branch?.ward || "",
    mapSrc:
      branch?.mapEmbedUrl ||
      branch?.mapUrl ||
      (branch?.latitude && branch?.longitude
        ? `https://maps.google.com/maps?q=${branch.latitude}%2C${branch.longitude}&z=15&output=embed`
        : "https://maps.google.com/maps?q=Vietnam&z=5&output=embed"),
  };
}

export function mapBranchToGallerySlide(branch) {
  const src = branch?.imageUrl || branch?.heroImageUrl || branch?.thumbnailUrl || "";

  if (!src) return null;

  return {
    src,
    alt: branch?.name || branch?.title || "Roborock showroom",
    thumb: branch?.thumbnailUrl || branch?.imageUrl || branch?.heroImageUrl || src,
  };
}

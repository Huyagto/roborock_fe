export function getSectionProductSlug(item) {
  if (item?.itemKey) return String(item.itemKey).trim();

  const href = String(item?.href || "").trim();
  if (!href) return "";

  const cleanPath = href.replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
  const segments = cleanPath.split("/").filter(Boolean);
  return segments.at(-1) || "";
}

export function buildFallbackHotspots(products) {
  return products.slice(0, 2).map((item, index) => ({
    ...item,
    sliderIndex: index,
    x: index === 0 ? "48%" : "68%",
    y: index === 0 ? "85%" : "90%",
  }));
}

export function resolveSectionProducts(products, section) {
  const productMap = new Map(
    products.map((product) => [String(product.slug || "").trim(), product]),
  );

  return (section?.items || [])
    .map((item, index) => {
      const slug = getSectionProductSlug(item);
      const matchedProduct = productMap.get(slug);
      if (!matchedProduct) return null;

      return {
        id: item.id || slug || index,
        sliderIndex: index,
        slug,
        name: item?.title || matchedProduct?.name || "Sản phẩm Roborock",
        vendor:
          item?.subtitle ||
          item?.metadata?.vendor ||
          matchedProduct?.vendor ||
          "Roborock Vietnam",
        price: item?.metadata?.priceLabel || matchedProduct?.price || "",
        badge: item?.badge || matchedProduct?.badge || "",
        href: matchedProduct.href,
        image: item?.imageUrl || item?.thumbUrl || matchedProduct?.image || "",
        thumb: item?.thumbUrl || item?.imageUrl || matchedProduct?.image || "",
        colors:
          Array.isArray(matchedProduct?.colors) && matchedProduct.colors.length
            ? matchedProduct.colors
            : ["#000"],
        x: item?.xPosition || "50%",
        y: item?.yPosition || "85%",
      };
    })
    .filter(Boolean);
}

export function wrapIndex(value, length) {
  if (!length) return 0;
  return ((value % length) + length) % length;
}

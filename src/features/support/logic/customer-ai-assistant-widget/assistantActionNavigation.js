function getProductActionHref(action) {
  const actionId = String(action?.id || "");
  const href = String(action?.value || "").trim();

  if (!actionId.startsWith("view-product-") || !href.startsWith("/products/") || href.includes("\\")) {
    return null;
  }

  const segments = href.split("/").filter(Boolean);
  if (segments.length !== 3 || segments[0] !== "products" || !segments[1] || !segments[2]) {
    return null;
  }

  return href;
}

export { getProductActionHref };

export function getProductSupplierMeta(product, suppliers = []) {
  if (!product) return { supplierId: "", supplierName: "Chưa gắn NCC" };

  const directSupplier = product.supplier
    || product.defaultSupplier
    || product.preferredSupplier
    || product.vendor
    || null;
  const rawSupplierId = product.supplierId
    || product.defaultSupplierId
    || product.preferredSupplierId
    || directSupplier?.id
    || "";
  const supplierId = rawSupplierId ? String(rawSupplierId) : "";
  const matchedSupplier = supplierId
    ? suppliers.find((item) => String(item.id) === supplierId)
    : null;

  return {
    supplierId: matchedSupplier?.id ? String(matchedSupplier.id) : supplierId,
    supplierName: matchedSupplier?.name
      || directSupplier?.name
      || directSupplier?.fullName
      || product.supplierName
      || "Chưa gắn NCC",
  };
}

export function mergeProductWithSupplier(existingProduct, nextProduct, supplier = null) {
  if (!existingProduct && !nextProduct) return null;

  const mergedProduct = { ...(existingProduct || {}), ...(nextProduct || {}) };
  if (supplier?.id || supplier?.name) {
    mergedProduct.supplier = supplier;
    mergedProduct.supplierId = supplier?.id
      ? String(supplier.id)
      : String(mergedProduct.supplierId || "");
    mergedProduct.supplierName = supplier?.name || mergedProduct.supplierName || "";
  }
  return mergedProduct;
}

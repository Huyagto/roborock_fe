export function normalizeImportReceiptsResponse(payload) {
  if (Array.isArray(payload)) {
    return { items: payload, suppliers: [] };
  }

  return {
    items: Array.isArray(payload?.items) ? payload.items : [],
    suppliers: Array.isArray(payload?.suppliers) ? payload.suppliers : [],
  };
}

export function collectAssignedBranchIds(user, fallbackBranchId = "") {
  const rawBranches = [
    ...(Array.isArray(user?.branches) ? user.branches : []),
    ...(Array.isArray(user?.assignedBranches) ? user.assignedBranches : []),
    ...(Array.isArray(user?.userBranches) ? user.userBranches : []),
    user?.branch,
    user?.assignedBranch,
    user?.staffProfile?.branch,
  ].filter(Boolean);

  const ids = rawBranches
    .map((item) => item?.branch?.id || item?.id || item?.branchId || "")
    .filter(Boolean)
    .map(String);

  if (!ids.length && fallbackBranchId) return [String(fallbackBranchId)];
  return [...new Set(ids)];
}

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

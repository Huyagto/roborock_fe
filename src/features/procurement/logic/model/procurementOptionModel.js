export function getProcurementProductId(option) {
  return String(
    option?.productId
      || option?.product?.id
      || option?.id
      || "",
  );
}

export function getProcurementSupplierName(option) {
  return (
    option?.supplierName
    || option?.supplier?.name
    || option?.product?.supplier?.name
    || "Chưa gắn NCC"
  );
}

export function findSelectedProcurementOption({
  productId,
  procurementProductOptions = [],
  procurementProductOptionMap,
}) {
  const selectedId = String(productId || "");
  if (!selectedId) return null;
  const options = Array.isArray(procurementProductOptions) ? procurementProductOptions : [];

  return (
    options.find(
      (option) => getProcurementProductId(option) === selectedId,
    )
    || procurementProductOptionMap?.get?.(selectedId)
    || null
  );
}

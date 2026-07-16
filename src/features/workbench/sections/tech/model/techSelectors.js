export function getReturnWarrantyRows(customerTickets) {
  return customerTickets.filter((ticket) => ["RETURN", "WARRANTY"].includes(String(ticket.type || "").toUpperCase()));
}

export function getLatestDiagnosticByFaultyId(diagnostics) {
  return diagnostics.reduce((accumulator, diagnostic) => {
    const key = String(diagnostic.faultyProductId || diagnostic.faultyProduct?.id || "");
    if (!key) return accumulator;
    const current = accumulator[key];
    const currentTime = new Date(current?.updatedAt || current?.createdAt || 0).getTime();
    const nextTime = new Date(diagnostic?.updatedAt || diagnostic?.createdAt || 0).getTime();
    if (!current || nextTime >= currentTime) accumulator[key] = diagnostic;
    return accumulator;
  }, {});
}

export function getTechFaultyRows({ faultyProducts, diagnostics, latestDiagnosticByFaultyId }) {
  const merged = new Map();
  faultyProducts.forEach((item) => {
    if (item?.id) merged.set(String(item.id), item);
  });
  diagnostics.forEach((diagnostic) => {
    const linkedFaulty = diagnostic?.faultyProduct;
    if (linkedFaulty?.id && !merged.has(String(linkedFaulty.id))) {
      merged.set(String(linkedFaulty.id), linkedFaulty);
    }
  });
  return [...merged.values()].map((item) => ({
    ...item,
    latestDiagnostic: latestDiagnosticByFaultyId[String(item.id)] || null,
  }));
}

export function getTechWarrantyTickets(returnWarrantyRows) {
  const visibleStatuses = new Set([
    "ESCALATED_TO_TECH", "TECH_REVIEWING", "WAITING_CUSTOMER", "RESOLVED", "CLOSED", "OPEN", "SERVICE_REVIEWING",
  ]);
  return returnWarrantyRows.filter((ticket) => visibleStatuses.has(ticket.status));
}

export function getSelectedTechTicket({ techWarrantyTickets, selectedTechTicketId }) {
  return techWarrantyTickets.find((ticket) => String(ticket.id) === String(selectedTechTicketId))
    || techWarrantyTickets[0]
    || null;
}

export function getTechHistoryRows(techFaultyRows) {
  return techFaultyRows
    .filter((item) => item.latestDiagnostic || item.status !== "PENDING")
    .map((item) => ({
      id: item.id,
      productName: item.product?.name || "-",
      sku: item.product?.sku || "-",
      branchName: item.warehouse?.branch?.name || "-",
      faultyStatus: item.status,
      classification: item.latestDiagnostic?.classification || "",
      recommendation: item.latestDiagnostic?.recommendation || "",
      inspectedAt: item.latestDiagnostic?.createdAt || item.resolvedAt || item.createdAt,
      inspectionFormCode: item.latestDiagnostic?.inspectionFormCode || "",
    }));
}

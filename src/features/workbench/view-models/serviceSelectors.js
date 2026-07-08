import { getCustomerLabel } from "@/features/workbench/utils/workbenchShared";

export function getFilteredOnlineOrders({ onlineOrderSearch, onlineOrderStatusFilter, onlineOrders }) {
  const query = onlineOrderSearch.trim().toLowerCase();
  return onlineOrders.filter((order) => {
    if (onlineOrderStatusFilter && order.status !== onlineOrderStatusFilter) return false;
    if (!query) return true;
    const customerName = getCustomerLabel(order.customer).toLowerCase();
    const customerPhone = String(order.customer?.phone || "").toLowerCase();
    const shippingAddress = String(order.shippingAddress || "").toLowerCase();
    return (
      String(order.id).includes(query)
      || customerName.includes(query)
      || customerPhone.includes(query)
      || shippingAddress.includes(query)
      || (order.items || []).some((item) => item.product?.name?.toLowerCase().includes(query) || item.product?.sku?.toLowerCase().includes(query))
    );
  });
}

export function getSelectedOnlineOrder({ filteredOnlineOrders, onlineOrders, selectedOnlineOrderId }) {
  return filteredOnlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
    || onlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
    || filteredOnlineOrders[0]
    || null;
}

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

    if (!current || nextTime >= currentTime) {
      accumulator[key] = diagnostic;
    }

    return accumulator;
  }, {});
}

export function getTechFaultyRows({ faultyProducts, diagnostics, latestDiagnosticByFaultyId }) {
  const merged = new Map();

  faultyProducts.forEach((item) => {
    if (!item?.id) return;
    merged.set(String(item.id), item);
  });

  diagnostics.forEach((diagnostic) => {
    const linkedFaulty = diagnostic?.faultyProduct;
    if (!linkedFaulty?.id) return;
    const key = String(linkedFaulty.id);
    if (!merged.has(key)) {
      merged.set(key, linkedFaulty);
    }
  });

  return [...merged.values()].map((item) => ({
    ...item,
    latestDiagnostic: latestDiagnosticByFaultyId[String(item.id)] || null,
  }));
}

export function getTechWarrantyTickets(returnWarrantyRows) {
  return returnWarrantyRows.filter((ticket) => ["ESCALATED_TO_TECH", "TECH_REVIEWING", "WAITING_CUSTOMER", "RESOLVED", "CLOSED", "OPEN", "SERVICE_REVIEWING"].includes(ticket.status));
}

export function getSelectedTechTicket({ techWarrantyTickets, selectedTechTicketId }) {
  return techWarrantyTickets.find((ticket) => String(ticket.id) === String(selectedTechTicketId)) || techWarrantyTickets[0] || null;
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

export function getTechFaultyReportRows(techFaultyRows) {
  const grouped = techFaultyRows.reduce((accumulator, item) => {
    const key = String(item.product?.id || item.id);
    if (!accumulator[key]) {
      accumulator[key] = {
        id: key,
        productName: item.product?.name || "-",
        sku: item.product?.sku || "-",
        totalCases: 0,
        pendingCases: 0,
        resolvedCases: 0,
        userErrorCount: 0,
        technicalErrorCount: 0,
        manufacturerErrorCount: 0,
      };
    }

    accumulator[key].totalCases += Number(item.quantity || 1);
    if (item.status === "RESOLVED") {
      accumulator[key].resolvedCases += Number(item.quantity || 1);
    } else {
      accumulator[key].pendingCases += Number(item.quantity || 1);
    }

    switch (String(item.latestDiagnostic?.classification || "").toUpperCase()) {
      case "USER_ERROR":
        accumulator[key].userErrorCount += Number(item.quantity || 1);
        break;
      case "TECHNICAL_ERROR":
        accumulator[key].technicalErrorCount += Number(item.quantity || 1);
        break;
      case "MANUFACTURER_ERROR":
        accumulator[key].manufacturerErrorCount += Number(item.quantity || 1);
        break;
      default:
        break;
    }

    return accumulator;
  }, {});

  return Object.values(grouped).sort((left, right) => right.totalCases - left.totalCases);
}

export function getSelectedOnlineOrderHistory({ filteredServiceTickets, selectedOnlineOrder }) {
  if (!selectedOnlineOrder) return [];
  return filteredServiceTickets.filter((ticket) => (
    String(ticket.order?.id || ticket.orderId || "") === String(selectedOnlineOrder.id)
    || String(ticket.customer?.id || ticket.customerId || "") === String(selectedOnlineOrder.customer?.id || "")
  ));
}

export function getApprovedProcurementRows(procurementRequests) {
  return procurementRequests.filter((item) => item.status === "BOD_APPROVED");
}

import { useMemo } from "react";
import techApi from "@/features/workbench/api/techApi";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import { techDiagnosticSchema } from "@/features/workbench/validation/workbenchFormSchemas";
import {
  getLatestDiagnosticByFaultyId,
  getReturnWarrantyRows,
  getSelectedTechTicket,
  getTechFaultyReportRows,
  getTechFaultyRows,
  getTechHistoryRows,
  getTechWarrantyTickets,
} from "@/features/workbench/view-models";

export default function useTechWorkbench({
  can,
  customerTickets,
  diagnostics,
  faultyProducts,
  selectedTechTicketId,
  setActiveId,
  setCustomerTickets,
  setDiagnostics,
  setError,
  setFaultyProducts,
  setLoading,
  setMessage,
  setTechForm,
  techForm,
}) {
  const returnWarrantyRows = useMemo(() => getReturnWarrantyRows(customerTickets), [customerTickets]);
  const latestDiagnosticByFaultyId = useMemo(() => getLatestDiagnosticByFaultyId(diagnostics), [diagnostics]);
  const techFaultyRows = useMemo(
    () => getTechFaultyRows({ faultyProducts, diagnostics, latestDiagnosticByFaultyId }),
    [diagnostics, faultyProducts, latestDiagnosticByFaultyId],
  );
  const techWarrantyTickets = useMemo(() => getTechWarrantyTickets(returnWarrantyRows), [returnWarrantyRows]);
  const selectedTechTicket = useMemo(
    () => getSelectedTechTicket({ techWarrantyTickets, selectedTechTicketId }),
    [selectedTechTicketId, techWarrantyTickets],
  );
  const techHistoryRows = useMemo(() => getTechHistoryRows(techFaultyRows), [techFaultyRows]);
  const techFaultyReportRows = useMemo(() => getTechFaultyReportRows(techFaultyRows), [techFaultyRows]);

  function preloadTechDiagnostic(item) {
    const latest = latestDiagnosticByFaultyId[String(item.id)] || null;
    setTechForm({
      diagnosticId: String(latest?.id || ""), faultyProductId: String(item.id),
      issue: latest?.issue || item.reason || "", inspectionResult: latest?.inspectionResult || "",
      classification: latest?.classification || "TECHNICAL_ERROR", recommendation: latest?.recommendation || "REPAIR",
      evidenceUrls: (latest?.evidenceUrls || []).join("\n"), inspectionFormCode: latest?.inspectionFormCode || `KT-${item.id}`,
      status: latest?.status || "COMPLETED",
      faultyStatus: latest?.faultyStatus || (item.status === "PENDING" ? "REPAIRING" : item.status || "REPAIRING"),
      escalationTarget: latest?.escalationTarget || "STORE_SUPERVISOR", escalationNote: latest?.escalationNote || "",
    });
    setActiveId("diagnostics");
  }

  async function acceptTechTicket(ticket) {
    if (!can("repair.update")) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await workbenchApi.updateCustomerTicketStatus(ticket.id, { status: "TECH_REVIEWING" });
      setCustomerTickets((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã tiếp nhận case #${ticket.id} cho kỹ thuật.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function saveTechDiagnostic() {
    if (!can("repair.diagnose")) return;
    const validation = techDiagnosticSchema.safeParse(techForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu kỹ thuật không hợp lệ."); return; }
    if (!techForm.faultyProductId || !techForm.issue.trim() || !techForm.inspectionResult.trim()) {
      setError("Vui lòng chọn case lỗi, nhập mô tả lỗi và kết quả kiểm tra kỹ thuật."); return;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      const response = await techApi.saveDiagnostic({
        diagnosticId: techForm.diagnosticId ? Number(techForm.diagnosticId) : undefined,
        faultyProductId: Number(techForm.faultyProductId), issue: techForm.issue.trim(),
        inspectionResult: techForm.inspectionResult.trim(), classification: techForm.classification,
        recommendation: techForm.recommendation, evidenceUrls: techForm.evidenceUrls,
        inspectionFormCode: techForm.inspectionFormCode.trim() || undefined,
        status: techForm.status, faultyStatus: techForm.faultyStatus,
      });
      const saved = response?.diagnostic || response;
      if (saved?.id) setDiagnostics((current) => [saved, ...current.filter((item) => Number(item.id) !== Number(saved.id))]);
      if (response?.faultyProduct?.id) setFaultyProducts((current) => current.map((item) => (Number(item.id) === Number(response.faultyProduct.id) ? response.faultyProduct : item)));
      setTechForm((current) => ({ ...current, diagnosticId: String(saved?.id || current.diagnosticId || "") }));
      setMessage("Đã lưu phiếu kiểm tra kỹ thuật.");
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function escalateTechCase() {
    if (!can("repair.update")) return;
    if (!techForm.faultyProductId) { setError("Vui lòng chọn case lỗi trước khi gửi yêu cầu xử lý."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const result = await techApi.escalateCase({ faultyProductId: Number(techForm.faultyProductId), targetRole: techForm.escalationTarget, note: techForm.escalationNote.trim() });
      setMessage(`Đã gửi yêu cầu xử lý lên ${techForm.escalationTarget}. Thông báo: ${result?.notifiedCount || 0} người.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  return { acceptTechTicket, escalateTechCase, preloadTechDiagnostic, returnWarrantyRows, saveTechDiagnostic, selectedTechTicket, techFaultyReportRows, techFaultyRows, techHistoryRows, techWarrantyTickets };
}

import { useState } from "react";

import styles from "@/features/customer-care/styles/CustomerCare.module.css";
import ComplaintDetailModal from "./ComplaintDetailModal";
import {
  getServiceTicketStatusLabel,
  SERVICE_TICKET_STATUS_OPTIONS,
} from "@/features/customer-care/logic/model/customerCarePresentation";

function TicketSubject({ ticket }) {
  const confidence = Number(ticket?.metadata?.aiConfidence);
  const badges = [
    String(ticket?.source || "").toUpperCase().startsWith("AI_ASSISTANT") ? "AI tạo" : "",
    Number.isFinite(confidence) ? `AI confidence: ${Math.round(confidence * 100)}%` : "",
    ticket?.metadata?.aiSuggestedDepartment === "TECHNICAL_STAFF" ? "Gợi ý: chuyển kỹ thuật" : "",
  ].filter(Boolean);
  return <div style={{ display: "grid", gap: 6 }}><span>{ticket?.subject || "-"}</span>{badges.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{badges.map((badge) => <span key={badge} style={{ display: "inline-flex", alignItems: "center", minHeight: 24, padding: "0 10px", borderRadius: 999, background: "#f3f4f6", color: "#111827", fontSize: 12, fontWeight: 700 }}>{badge}</span>)}</div> : null}</div>;
}

export function renderAfterSalesTicketSubject(ticket) {
  return <TicketSubject ticket={ticket} />;
}

export default function ComplaintManagementView({ contract }) {
  const {
    tickets, statusFilter, setStatusFilter, updateStatus, loading, Table,
    getCustomerLabel, getTicketTypeLabel, dateTime,
  } = contract;
  const [selectedId, setSelectedId] = useState("");
  const [resolution, setResolution] = useState("");
  const selected = tickets.find((ticket) => String(ticket.id) === String(selectedId)) || null;
  const runAction = async (status, message) => {
    if (!selected) return;
    await updateStatus(selected.id, status, message, resolution);
    if (["RESOLVED", "CLOSED", "CANCELLED"].includes(status)) setResolution("");
  };
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Danh sách khiếu nại</h2><p>Theo dõi các khiếu nại khách hàng gửi đến Customer Service.</p></div></div>
      <div className={styles.formGrid}><label>Trạng thái phiếu<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">Tất cả trạng thái</option>{SERVICE_TICKET_STATUS_OPTIONS.map((status) => <option key={status} value={status}>{getServiceTicketStatusLabel(status)}</option>)}</select></label></div>
      <ComplaintDetailModal complaint={selected} resolution={resolution} onResolutionChange={setResolution} onClose={() => setSelectedId("")} onAction={runAction} loading={loading} dateTime={dateTime} getTicketTypeLabel={getTicketTypeLabel} />
      <Table
        rows={tickets}
        columns={[
          { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
          { key: "customer", label: "Khách hàng", render: (row) => getCustomerLabel(row.customer) },
          { key: "email", label: "Email", render: (row) => row.customer?.email || "-" },
          { key: "subject", label: "Tiêu đề", render: renderAfterSalesTicketSubject },
          { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
          { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
          { key: "actions", label: "Thao tác", render: (row) => <button className={styles.tableActionButton} type="button" onClick={() => { setSelectedId(String(row.id)); setResolution(row.resolution || ""); }}>{["RESOLVED", "CLOSED", "CANCELLED"].includes(row.status) ? "Xem chi tiết" : "Xem & xử lý"}</button> },
        ]}
        emptyText="Chưa có khiếu nại nào."
      />
    </section>
  );
}

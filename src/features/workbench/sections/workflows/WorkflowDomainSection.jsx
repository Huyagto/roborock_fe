"use client";

import { useMemo, useState } from "react";
import SectionTabs from "@/shared/ui/navigation/SectionTabs";
import WorkflowCaseDetail from "./WorkflowCaseDetail";
import WorkflowQueueTable from "./WorkflowQueueTable";
import useWorkflowCenter from "./useWorkflowCenter";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCenterSection.module.css";

function normalizeFilterStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  return normalized === "INSPECTING" ? "TECH_INSPECTING" : normalized;
}

export default function WorkflowDomainSection({ domain, title, description, can, roleName, setMessage, enableStatusFilter = false, enableHistory = false, statusOrder = [], typeFilter = "" }) {
  const [listView, setListView] = useState("queue");
  const center = useWorkflowCenter(can, domain, roleName, [domain], listView);
  const [statusFilter, setStatusFilter] = useState("");
  const normalizedTypeFilter = String(typeFilter || "").trim().toUpperCase();
  const domainRows = normalizedTypeFilter
    ? center.rows.filter((row) => String(row.type || "").trim().toUpperCase() === normalizedTypeFilter)
    : center.rows;
  const statusOrderKey = statusOrder.map(normalizeFilterStatus).join("|");
  const statusOptions = useMemo(() => {
    const order = new Map(statusOrderKey.split("|").filter(Boolean).map((status, index) => [status, index]));
    return Array.from(new Set(domainRows.map((row) => normalizeFilterStatus(row.status)).filter(Boolean))).sort((left, right) => {
      const leftOrder = order.get(left) ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = order.get(right) ?? Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder || getWorkflowStatusLabel(left).localeCompare(getWorkflowStatusLabel(right), "vi");
    });
  }, [domainRows, statusOrderKey]);
  const visibleRows = statusFilter
    ? domainRows.filter((row) => normalizeFilterStatus(row.status) === statusFilter)
    : domainRows;

  if (!center.sources.length) return null;

  return (
    <section className={styles.section} aria-label={title}>
      {enableHistory ? <SectionTabs ariaLabel={`${title} - chế độ xem`} activeId={listView} items={[{ id: "queue", label: "Cần xử lý" }, { id: "history", label: "Lịch sử xử lý" }]} onSelect={(nextView) => { setStatusFilter(""); setListView(nextView); }} /> : null}
      <header className={styles.header}>
        <div><h2>{title}</h2><p>{description}</p></div>
        <div className={styles.headerActions}>
          {enableStatusFilter || enableHistory ? (
            <label className={styles.statusFilter}>
              <span>Trạng thái</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {statusOptions.map((status) => <option key={status} value={status}>{getWorkflowStatusLabel(status)}</option>)}
              </select>
            </label>
          ) : null}
          <button type="button" onClick={center.refresh} disabled={center.busy}>Làm mới</button>
        </div>
      </header>
      {center.error ? <p className={styles.error} role="alert">{center.error}</p> : null}
      <WorkflowQueueTable domain={domain} rows={visibleRows} busy={center.busy} can={can} roleName={roleName} onOpen={center.openDetail} onAction={center.runAction} onReceiptAction={center.runReceiptAction} onRefresh={center.refresh} />
      {center.busy ? <p className={styles.loading} aria-live="polite">Đang đồng bộ dữ liệu…</p> : null}
      {center.opened ? <WorkflowCaseDetail key={`${center.opened.domain}-${center.opened.row.id}`} domain={center.opened.domain} row={center.opened.row} can={can} roleName={roleName} readOnly={enableHistory && listView === "history"} onClose={center.closeDetail} onUpdated={center.refreshOpened} onSuccess={setMessage} /> : null}
    </section>
  );
}

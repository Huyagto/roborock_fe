"use client";

import { useMemo, useState } from "react";
import SectionTabs from "@/shared/ui/navigation/SectionTabs";
import WorkflowCaseDetail from "../ui/WorkflowCaseDetail";
import WorkflowQueueTable from "../ui/WorkflowQueueTable";
import useWorkflowCenter from "../logic/hooks/useWorkflowCenter";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import styles from "../styles/WorkflowCenterSection.module.css";

function normalizeFilterStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  return normalized === "INSPECTING" ? "TECH_INSPECTING" : normalized;
}

export default function WorkflowDomainSection({ domain, title, can, roleName, setMessage, setError, enableStatusFilter = false, enableHistory = false, statusOrder = [], typeFilter = "" }) {
  const [listView, setListView] = useState("queue");
  const normalizedTypeFilter = String(typeFilter || "").trim().toUpperCase();
  const center = useWorkflowCenter(can, domain, roleName, [domain], listView, normalizedTypeFilter ? { type: normalizedTypeFilter } : {});
  const [statusFilter, setStatusFilter] = useState("");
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
  const showInitialSync = center.refreshing && visibleRows.length === 0;

  async function handleAction(row, action) {
    setMessage?.("");
    setError?.("");
    const result = await center.runAction(row, action);
    if (result?.ok) {
      const message = action === "supervisor-approve"
        ? "\u0110\u00e3 duy\u1ec7t v\u00e0 chuy\u1ec3n h\u1ed3 s\u01a1 tr\u1ea3 nh\u00e0 cung c\u1ea5p \u0111\u1ebfn Operations."
        : action === "supervisor-reject"
          ? "\u0110\u00e3 tr\u1ea3 h\u1ed3 s\u01a1 cho Warehouse ch\u1ec9nh s\u1eeda."
          : "\u0110\u00e3 c\u1eadp nh\u1eadt h\u1ed3 s\u01a1 th\u00e0nh c\u00f4ng.";
      setMessage?.(message);
    } else if (result?.error) {
      setError?.(result.error);
    }
    return result;
  }

  if (!center.sources.length) return null;

  return (
    <section className={styles.section} aria-label={title}>
      {enableHistory ? <SectionTabs ariaLabel={`${title} - chế độ xem`} activeId={listView} items={[{ id: "queue", label: "Cần xử lý" }, { id: "history", label: "Lịch sử xử lý" }]} onSelect={(nextView) => { setStatusFilter(""); setListView(nextView); }} /> : null}
      {enableStatusFilter || enableHistory ? (
        <div className={styles.toolbar}>
          <div className={styles.headerActions}>
            <label className={styles.statusFilter}>
              <span>Trạng thái</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {statusOptions.map((status) => <option key={status} value={status}>{getWorkflowStatusLabel(status)}</option>)}
              </select>
            </label>
          </div>
        </div>
      ) : null}
      {center.error ? <p className={styles.error} role="alert">{center.error}</p> : null}
      {showInitialSync ? (
        <p className={styles.loading} aria-live="polite">Đang đồng bộ dữ liệu…</p>
      ) : (
        <WorkflowQueueTable domain={domain} rows={visibleRows} busy={center.actionBusy} can={can} roleName={roleName} onOpen={center.openDetail} onAction={handleAction} onReceiptAction={center.runReceiptAction} onRefresh={center.refresh} />
      )}
      {center.refreshing && visibleRows.length > 0 ? <p className={styles.loading} aria-live="polite">Đang đồng bộ dữ liệu…</p> : null}
      {center.opened ? <WorkflowCaseDetail key={`${center.opened.domain}-${center.opened.row.id}`} domain={center.opened.domain} row={center.opened.row} can={can} roleName={roleName} readOnly={enableHistory && listView === "history"} onClose={center.closeDetail} onUpdated={center.refreshOpened} onSuccess={setMessage} onError={setError} /> : null}
    </section>
  );
}

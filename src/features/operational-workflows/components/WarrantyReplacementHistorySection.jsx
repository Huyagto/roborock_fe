"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import WorkflowCaseDetail from "../ui/WorkflowCaseDetail";
import WorkflowQueueTable from "../ui/WorkflowQueueTable";
import styles from "../styles/WorkflowCenterSection.module.css";

export default function WarrantyReplacementHistorySection({ can, roleName }) {
  const [rows, setRows] = useState([]);
  const [opened, setOpened] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setRows(await workflowApi.listAfterSalesCases({ flow: "warrantyReplacement", view: "history", limit: 200 }) || []);
    } catch (cause) {
      setError(cause?.message || "Không thể tải lịch sử bảo hành.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const statusOptions = useMemo(() => Array.from(new Set(rows.map((row) => row.status).filter(Boolean)))
    .sort((left, right) => getWorkflowStatusLabel(left).localeCompare(getWorkflowStatusLabel(right), "vi")), [rows]);
  const visibleRows = statusFilter ? rows.filter((row) => row.status === statusFilter) : rows;

  async function openDetail(row) {
    setBusy(true);
    setError("");
    try {
      setOpened(await workflowApi.getAfterSalesCase(row.id));
    } catch (cause) {
      setError(cause?.message || "Không thể tải chi tiết hồ sơ bảo hành.");
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.section} aria-label="Lịch sử bảo hành">
    <header className={styles.header}>
      <div><h2>Lịch sử bảo hành</h2><p>Các phiếu đổi máy bảo hành mà bạn đã duyệt hoặc hoàn tất xuất máy.</p></div>
      <div className={styles.headerActions}>
        <label className={styles.statusFilter}>
          <span>Trạng thái</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {statusOptions.map((status) => <option key={status} value={status}>{getWorkflowStatusLabel(status)}</option>)}
          </select>
        </label>
        <button type="button" onClick={refresh} disabled={busy}>Làm mới</button>
      </div>
    </header>
    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    <WorkflowQueueTable domain="afterSales" rows={visibleRows} busy={busy} can={can} roleName={roleName} onOpen={openDetail} onAction={() => undefined} onReceiptAction={() => undefined} onRefresh={refresh} />
    {busy ? <p className={styles.loading} aria-live="polite">Đang tải lịch sử bảo hành...</p> : null}
    {opened ? <WorkflowCaseDetail domain="afterSales" row={opened} can={can} roleName={roleName} readOnly onClose={() => setOpened(null)} onUpdated={refresh} /> : null}
  </section>;
}

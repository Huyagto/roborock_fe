"use client";

import WorkflowCaseDetail from "./WorkflowCaseDetail";
import WorkflowQueueTable from "./WorkflowQueueTable";
import useWorkflowCenter from "./useWorkflowCenter";
import styles from "./WorkflowCenterSection.module.css";

export default function WorkflowDomainSection({ domain, title, description, can, roleName, setMessage }) {
  const center = useWorkflowCenter(can, domain, roleName, [domain]);

  if (!center.sources.length) return null;

  return (
    <section className={styles.section} aria-label={title}>
      <header className={styles.header}>
        <div><h2>{title}</h2><p>{description}</p></div>
        <button type="button" onClick={center.refresh} disabled={center.busy}>Làm mới</button>
      </header>
      {center.error ? <p className={styles.error} role="alert">{center.error}</p> : null}
      <WorkflowQueueTable domain={domain} rows={center.rows} busy={center.busy} can={can} roleName={roleName} onOpen={center.openDetail} onAction={center.runAction} onReceiptAction={center.runReceiptAction} onRefresh={center.refresh} />
      {center.busy ? <p className={styles.loading} aria-live="polite">Đang đồng bộ dữ liệu…</p> : null}
      {center.opened ? <WorkflowCaseDetail key={`${center.opened.domain}-${center.opened.row.id}`} domain={center.opened.domain} row={center.opened.row} can={can} roleName={roleName} onClose={center.closeDetail} onUpdated={center.refreshOpened} onSuccess={setMessage} /> : null}
    </section>
  );
}

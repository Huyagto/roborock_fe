"use client";

import { useSearchParams } from "next/navigation";
import WorkflowCaseDetail from "./WorkflowCaseDetail";
import WorkflowQueueTable from "./WorkflowQueueTable";
import useWorkflowCenter from "./useWorkflowCenter";
import styles from "./WorkflowCenterSection.module.css";

export default function WorkflowCenterSection({ can, roleName }) {
  const searchParams = useSearchParams();
  const center = useWorkflowCenter(can, searchParams.get("domain") || "");

  return (
    <section className={styles.section} aria-labelledby="workflow-title">
      <header className={styles.header}>
        <div>
          <h2 id="workflow-title">Trung tâm nghiệp vụ</h2>
          <p>Chỉ hiển thị hành động đúng quyền và đúng trạng thái hiện tại.</p>
        </div>
        <button type="button" onClick={center.refresh} disabled={center.busy}>Làm mới</button>
      </header>
      <div className={styles.tabs} role="tablist" aria-label="Loại nghiệp vụ">
        {center.sources.map((source) => (
          <button key={source.key} type="button" role="tab" aria-selected={center.active === source.key} className={center.active === source.key ? styles.activeTab : ""} onClick={() => center.setSelected(source.key)}>
            {source.label}<span>{center.data[source.key]?.length || 0}</span>
          </button>
        ))}
      </div>
      {center.error ? <p className={styles.error} role="alert">{center.error}</p> : null}
      <WorkflowQueueTable domain={center.active} rows={center.rows} busy={center.busy} can={can} roleName={roleName} onOpen={center.openDetail} onAction={center.runAction} onReceiptAction={center.runReceiptAction} onRefresh={center.refresh} />
      {center.busy ? <p className={styles.loading} aria-live="polite">Đang đồng bộ dữ liệu…</p> : null}
      {center.opened ? <WorkflowCaseDetail key={`${center.opened.domain}-${center.opened.row.id}`} domain={center.opened.domain} row={center.opened.row} can={can} roleName={roleName} onClose={center.closeDetail} onUpdated={center.refreshOpened} /> : null}
    </section>
  );
}

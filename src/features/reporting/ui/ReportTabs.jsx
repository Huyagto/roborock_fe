import { REPORT_TYPES } from "../logic/reportConfig";
import styles from "../styles/ReportCenter.module.css";

export default function ReportTabs({ activeReport, onChange }) {
  function handleKeyDown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = [...event.currentTarget.parentElement.querySelectorAll('[role="tab"]')];
    const currentIndex = tabs.indexOf(event.currentTarget);
    const nextIndex = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tabs.length - 1
        : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    event.preventDefault();
    tabs[nextIndex].focus();
    onChange(REPORT_TYPES[nextIndex].id);
  }

  return (
    <div className={styles.tabsScroller}>
      <div className={styles.tabs} role="tablist" aria-label="Loại báo cáo">
        {REPORT_TYPES.map((report) => (
          <button
            key={report.id}
            id={`report-tab-${report.id}`}
            type="button"
            role="tab"
            aria-selected={activeReport === report.id}
            aria-controls={`report-panel-${report.id}`}
            tabIndex={activeReport === report.id ? 0 : -1}
            className={activeReport === report.id ? styles.activeTab : styles.tab}
            onClick={() => onChange(report.id)}
            onKeyDown={handleKeyDown}
          >
            {report.label}
          </button>
        ))}
      </div>
    </div>
  );
}

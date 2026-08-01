import { Download, Send } from "lucide-react";
import styles from "../styles/ReportCenter.module.css";

export default function ReportHeader({ canExport, canSend, onExport, onSend }) {
  if (!canExport && !canSend) return null;

  return (
    <header className={styles.reportHeader}>
      <div className={styles.headerActions}>
        {canExport ? (
          <button type="button" className={styles.secondaryButton} onClick={onExport}>
            <Download size={16} aria-hidden="true" />
            Xuất Excel
          </button>
        ) : null}
        {canSend ? (
          <button type="button" className={styles.primaryButton} onClick={onSend}>
            <Send size={16} aria-hidden="true" />
            Gửi báo cáo
          </button>
        ) : null}
      </div>
    </header>
  );
}

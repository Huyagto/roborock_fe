"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import styles from "../styles/ReportCenter.module.css";

export default function SendReportDrawer({ note, setNote, reportLabel, rangeLabel, recipientLabel, onSubmit, onClose }) {
  const titleId = useId();
  const drawerRef = useRef(null);
  const [submitState, setSubmitState] = useState("idle");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && submitState !== "submitting") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll('button:not([disabled]), textarea:not([disabled]), select:not([disabled]), input:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, submitState]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitState === "submitting") return;
    setSubmitState("submitting");
    const completed = await onSubmit();
    setSubmitState(completed ? "success" : "error");
  }

  const submitting = submitState === "submitting";

  return (
    <div className={styles.drawerOverlay} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !submitting && onClose()}>
      <aside ref={drawerRef} className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={styles.drawerHeader}>
          <div><h2 id={titleId}>Gửi báo cáo</h2><p>Gửi ghi chú báo cáo theo đúng luồng phê duyệt hiện tại.</p></div>
          <button type="button" className={styles.iconButton} onClick={onClose} disabled={submitting} aria-label="Đóng cửa sổ gửi báo cáo" autoFocus><X size={20} aria-hidden="true" /></button>
        </header>
        <form className={styles.drawerBody} onSubmit={handleSubmit}>
          <dl className={styles.reportMeta}>
            <div><dt>Loại báo cáo</dt><dd>{reportLabel}</dd></div>
            <div><dt>Khoảng thời gian</dt><dd>{rangeLabel}</dd></div>
            <div><dt>Người nhận</dt><dd>{recipientLabel}</dd></div>
          </dl>
          <label className={styles.noteField}>
            <span>Ghi chú báo cáo</span>
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Nêu ngắn gọn tình hình, vấn đề cần lưu ý hoặc đề xuất hỗ trợ…" disabled={submitting || submitState === "success"} />
          </label>
          {submitState === "success" ? <p className={styles.successMessage} role="status">Báo cáo đã được gửi thành công.</p> : null}
          {submitState === "error" ? <p className={styles.errorMessage} role="alert">Không thể gửi báo cáo. Vui lòng kiểm tra thông báo hệ thống và thử lại.</p> : null}
          <div className={styles.drawerActions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={submitting}>{submitState === "success" ? "Đóng" : "Hủy"}</button>
            {submitState !== "success" ? <button type="submit" className={styles.primaryButton} disabled={submitting || !note.trim()}>{submitting ? "Đang gửi…" : "Gửi báo cáo"}</button> : null}
          </div>
        </form>
      </aside>
    </div>
  );
}

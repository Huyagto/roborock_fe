"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./Modal.module.css";

const focusableSelector = [
  "a[href]", "button:not([disabled])", "textarea:not([disabled])",
  "input:not([disabled])", "select:not([disabled])", "[tabindex]:not([tabindex='-1'])",
].join(",");

function lockBodyScroll() {
  const body = document.body;
  const lockCount = Number(body.dataset.modalScrollLockCount || 0);
  if (lockCount === 0) body.dataset.modalPreviousOverflow = body.style.overflow;
  body.dataset.modalScrollLockCount = String(lockCount + 1);
  body.style.overflow = "hidden";

  return () => {
    const nextCount = Math.max(0, Number(body.dataset.modalScrollLockCount || 1) - 1);
    if (nextCount > 0) {
      body.dataset.modalScrollLockCount = String(nextCount);
      return;
    }
    body.style.overflow = body.dataset.modalPreviousOverflow || "";
    delete body.dataset.modalScrollLockCount;
    delete body.dataset.modalPreviousOverflow;
  };
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  closeDisabled = false,
  closeOnBackdrop = true,
  initialFocusRef,
  className = "",
  bodyClassName = "",
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeDisabledRef = useRef(closeDisabled);

  useEffect(() => {
    onCloseRef.current = onClose;
    closeDisabledRef.current = closeDisabled;
  }, [closeDisabled, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const unlockBodyScroll = lockBodyScroll();
    const dialog = dialogRef.current;
    const focusables = () => [...(dialog?.querySelectorAll(focusableSelector) || [])];

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !closeDisabledRef.current) {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.requestAnimationFrame(() => (initialFocusRef?.current || focusables()[0] || dialog)?.focus());
    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [initialFocusRef, open]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && closeOnBackdrop && !closeDisabled) onClose?.();
      }}
    >
      <section
        ref={dialogRef}
        className={`${styles.dialog} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
        >
        <header className={styles.header}>
          <div>
            <h2 id={titleId}>{title}</h2>
            {description ? <p id={descriptionId}>{description}</p> : null}
          </div>
          <button type="button" className={styles.close} onClick={onClose} disabled={closeDisabled} aria-label="Đóng">×</button>
        </header>
        <div className={`${styles.body} ${bodyClassName}`.trim()}>{children}</div>
        {footer ? <footer className={styles.footer}>{footer}</footer> : null}
      </section>
    </div>
  );
}

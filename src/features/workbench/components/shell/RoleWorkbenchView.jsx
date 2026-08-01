import AdminWorkbenchShell from "@/shared/ui/admin/AdminWorkbenchShell";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import WorkbenchSectionRenderer from "../../ui/shell/WorkbenchSectionRenderer";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

export default function RoleWorkbenchView({
  activeId,
  error,
  items,
  message,
  onClearError,
  onClearMessage,
  onLogout,
  onSelect,
  rendererContract,
  user,
}) {
  const activeItem = items.find((item) => item.id === activeId);
  const parentItem = activeItem?.hidden
    ? items.find((item) => item.id === activeItem.parentId)
    : null;
  const shellActiveId = parentItem?.id || activeId;
  const groupRoot = parentItem || activeItem;
  const groupedItems = groupRoot?.groupTabs
    ? [
        { id: groupRoot.id, label: groupRoot.tabLabel || groupRoot.label },
        ...items
          .filter((item) => item.parentId === groupRoot.id)
          .map((item) => ({ id: item.id, label: item.tabLabel || item.label })),
      ]
    : [];
  const visibleError = error === "Insufficient branch inventory"
    ? "Tồn kho tại chi nhánh không đủ để xuất số lượng được yêu cầu."
    : error;

  return (
    <AdminWorkbenchShell
      user={user}
      items={items.filter((item) => !item.hidden)}
      activeId={shellActiveId}
      onSelect={onSelect}
      onLogout={onLogout}
      renderContent={() => (
        <section className={styles.page}>
          {visibleError ? (
            <div
              className={`${styles.workbenchToast} ${styles.workbenchToastError}`}
              role="alert"
              aria-live="assertive"
            >
              <span className={styles.workbenchToastIcon} aria-hidden="true">!</span>
              <span className={styles.workbenchToastMessage}>{visibleError}</span>
              <button
                type="button"
                className={styles.workbenchToastClose}
                onClick={onClearError}
                aria-label="Đóng thông báo lỗi"
              >
                ×
              </button>
            </div>
          ) : message ? (
            <div
              className={styles.workbenchToast}
              role="status"
              aria-live="polite"
            >
              <span className={styles.workbenchToastIcon} aria-hidden="true">
                ✓
              </span>
              <span className={styles.workbenchToastMessage}>{message}</span>
              <button
                type="button"
                className={styles.workbenchToastClose}
                onClick={onClearMessage}
                aria-label="Đóng thông báo"
              >
                ×
              </button>
            </div>
          ) : null}
          {groupedItems.length > 1 ? (
            <WorkbenchSubnav
              ariaLabel={groupRoot.label}
              items={groupedItems}
              activeId={activeId}
              onSelect={onSelect}
            />
          ) : null}
          <header className={styles.workbenchContentHeader}>
            <h1>{activeItem?.label || parentItem?.label || "Khu vực làm việc"}</h1>
            {activeItem?.description ? <p>{activeItem.description}</p> : null}
          </header>
          <div className={styles.workbenchContentFlow}>
            <WorkbenchSectionRenderer {...rendererContract} />
          </div>
        </section>
      )}
    />
  );
}

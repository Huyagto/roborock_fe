import AdminWorkbenchShell from "@/shared/ui/admin/AdminWorkbenchShell";
import WorkbenchSectionRenderer from "@/features/workbench/views/WorkbenchSectionRenderer";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function RoleWorkbenchView({
  activeId,
  assignedBranches,
  currentBranchId,
  error,
  items,
  message,
  onLogout,
  onSelect,
  rendererContract,
  user,
}) {
  return (
    <AdminWorkbenchShell
      user={user}
      pageTitle={items.find((item) => item.id === activeId)?.label || "Workbench"}
      items={items}
      activeId={activeId}
      assignedBranches={assignedBranches}
      currentBranchId={currentBranchId}
      onSelect={onSelect}
      onLogout={onLogout}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          <WorkbenchSectionRenderer {...rendererContract} />
        </section>
      )}
    />
  );
}

import styles from "./AdminLayout.module.css";

function joinClassNames(...values) {
  return values.filter(Boolean).join(" ");
}

export function AdminStack({ as: Component = "section", className, children, ...props }) {
  return <Component className={joinClassNames(styles.stack, className)} {...props}>{children}</Component>;
}

export function AdminPanel({ as: Component = "section", className, children, ...props }) {
  return <Component className={joinClassNames(styles.panel, className)} {...props}>{children}</Component>;
}

export function AdminPanelHeader({ title, description, actions, headingLevel = 2, children, className }) {
  const Heading = `h${headingLevel}`;
  return (
    <header className={joinClassNames(styles.header, className)}>
      <div className={styles.headerText}>
        {title ? <Heading>{title}</Heading> : null}
        {description ? <p>{description}</p> : null}
        {children}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}

export function AdminPanelBody({ flush = false, className, children, ...props }) {
  return <div className={joinClassNames(flush ? styles.bodyFlush : styles.body, className)} {...props}>{children}</div>;
}

export function AdminToolbar({ className, children, ...props }) {
  return <div className={joinClassNames(styles.toolbar, className)} {...props}>{children}</div>;
}

export function AdminEmptyState({ className, children, ...props }) {
  return <div className={joinClassNames(styles.empty, className)} {...props}>{children}</div>;
}

export function AdminActionList({ className, children, ...props }) {
  return <div className={joinClassNames(styles.actionList, className)} {...props}>{children}</div>;
}

export function AdminReportGrid({ as: Component = "section", className, children, ...props }) {
  return <Component className={joinClassNames(styles.reportGrid, className)} {...props}>{children}</Component>;
}

export function AdminActionButton({ title, description, count, tone = "neutral", className, ...props }) {
  return (
    <button type="button" className={joinClassNames(styles.actionButton, className)} {...props}>
      <span className={styles.actionHeading}>
        <strong>{title}</strong>
        {count !== undefined && count !== null ? (
          <span className={joinClassNames(styles.countBadge, styles[`countBadge_${tone}`])}>{count}</span>
        ) : null}
      </span>
      {description ? <span className={styles.actionDescription}>{description}</span> : null}
    </button>
  );
}

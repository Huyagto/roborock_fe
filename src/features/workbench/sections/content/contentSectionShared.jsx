"use client";

import { contentApi } from "@/features/workbench/api/contentApi";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

const STATUS_LABELS = {
  ACTIVE: "Đang hiển thị",
  INACTIVE: "Tạm ẩn",
  OUT_OF_STOCK: "Tạm hết hàng",
  DRAFT: "Bản nháp",
  PENDING_REVIEW: "Chờ duyệt",
  TEMPORARILY_HIDDEN: "Tạm ẩn",
  DISCONTINUED: "Ngừng kinh doanh",
  PUBLISHED: "Đang xuất bản",
  ARCHIVED: "Đã lưu trữ",
};

export function getContentStatusLabel(value) {
  return STATUS_LABELS[value] || value || "Chưa xác định";
}

export function StatusPill({ status, value }) {
  const current = status || value;
  return <span className={styles.posInfoChip}>{getContentStatusLabel(current)}</span>;
}

export function PanelHeader({ kicker, title, description, actions, actionLabel, onAction }) {
  return (
    <header className={styles.panelHeader}>
      <div>
        {kicker ? <span className={styles.sectionEyebrow}>{kicker}</span> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className={styles.inlineActions}>{actions}</div> : null}
      {!actions && actionLabel && onAction ? (
        <div className={styles.inlineActions}>
          <button type="button" className={styles.secondaryActionButton} onClick={onAction}>
            {actionLabel}
          </button>
        </div>
      ) : null}
    </header>
  );
}

export function Field({
  label,
  children,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  min,
  max,
  step,
  disabled,
}) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children || (
        <input
          className={styles.input}
          type={type}
          value={value ?? ""}
          required={required}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        />
      )}
    </label>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, ...props }) {
  if (!label) {
    return <textarea className={styles.textarea} rows={rows} value={value} onChange={(event) => onChange?.(event.target.value)} {...props} />;
  }

  return (
    <Field label={label}>
      <textarea
        className={styles.textarea}
        rows={rows}
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
        {...props}
      />
    </Field>
  );
}

export function SelectField({ label, options = [], placeholder, allowEmpty, value, onChange, ...props }) {
  const control = (
    <select
      className={styles.select}
      value={value ?? ""}
      onChange={(event) => onChange?.(event.target.value)}
      {...props}
    >
      {allowEmpty || placeholder ? <option value="">{placeholder || "Chọn"}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (!label) return control;

  return <Field label={label}>{control}</Field>;
}

export function FileField({ label, helper, onChange, ...props }) {
  return (
    <Field label={label}>
      <input
        className={styles.input}
        type="file"
        onChange={(event) => onChange?.(event.target.files?.[0] || null)}
        {...props}
      />
      {helper ? <small className={styles.helper}>{helper}</small> : null}
    </Field>
  );
}

export function FilterBar({
  children,
  query,
  setQuery,
  status,
  setStatus,
  statusOptions = [],
  onRefresh,
}) {
  if (children) {
    return <div className={styles.inventoryToolbar}>{children}</div>;
  }

  return (
    <div className={styles.inventoryToolbar}>
      <label>
        Tìm kiếm
        <input
          value={query ?? ""}
          onChange={(event) => setQuery?.(event.target.value)}
          placeholder="Tìm theo tên, SKU..."
        />
      </label>
      <label>
        Trạng thái
        <select value={status ?? ""} onChange={(event) => setStatus?.(event.target.value)}>
          <option value="">Tất cả</option>
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option] || option}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className={styles.secondaryActionButton} onClick={() => setQuery?.("")}>
        Xóa lọc
      </button>
      <button type="button" className={styles.secondaryActionButton} onClick={() => onRefresh?.()}>
        Tải lại
      </button>
    </div>
  );
}

export function PaginationControls({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className={styles.paginationBar}>
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>Trước</button>
      <span>{page} / {totalPages}</span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>Sau</button>
    </div>
  );
}

export { contentApi, styles };
export * from "./contentSectionModel";


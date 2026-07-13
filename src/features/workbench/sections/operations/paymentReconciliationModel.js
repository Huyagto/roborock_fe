const TRIGGER_LABELS = {
  SCHEDULED: "Tự động",
  MANUAL: "Thủ công",
};

const STATUS_LABELS = {
  COMPLETED: "Hoàn tất",
  RUNNING: "Đang chạy",
  FAILED: "Thất bại",
};

export function getReconciliationTriggerLabel(value) {
  return TRIGGER_LABELS[value] || value || "Không rõ";
}

export function getReconciliationStatusLabel(value) {
  return STATUS_LABELS[value] || value || "Không rõ";
}

export function formatReconciliationDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
}

export function isEmptyReconciliationRun(run) {
  return run?.status === "COMPLETED"
    && Number(run.scanned || 0) === 0
    && Number(run.reconciled || 0) === 0
    && Number(run.expired || 0) === 0
    && Number(run.providerErrors || 0) === 0
    && !run.errorMessage;
}

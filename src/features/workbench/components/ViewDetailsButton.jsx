import { Eye } from "lucide-react";

export default function ViewDetailsButton({ label = "Xem chi tiết", title = label, ...buttonProps }) {
  return (
    <button type="button" aria-label={label} title={title} {...buttonProps}>
      <Eye size={14} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

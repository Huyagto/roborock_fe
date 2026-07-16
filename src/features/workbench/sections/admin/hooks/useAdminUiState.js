import { useState } from "react";

export default function useAdminUiState() {
  const [auditLogPage, setAuditLogPage] = useState(1);
  return { auditLogPage, setAuditLogPage };
}

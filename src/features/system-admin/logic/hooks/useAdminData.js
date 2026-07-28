import { useState } from "react";

const EMPTY_PAGINATION = { page: 1, limit: 20, total: 0, totalPages: 1 };

export default function useAdminData() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLogPagination, setAuditLogPagination] = useState(EMPTY_PAGINATION);
  return { users, setUsers, roles, setRoles, auditLogs, setAuditLogs, auditLogPagination, setAuditLogPagination };
}

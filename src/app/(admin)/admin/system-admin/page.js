"use client";

import { useState } from "react";
import AccessManagementPage from "@/features/permissions/views/AccessManagementPage";
import { useAuth } from "@/components/login/AuthContext";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";

const SYSTEM_ITEMS = [
  {
    id: "admin-users",
    label: "Admin roles",
    permissions: ["user.read", "role.read", "permission.assign", "user.update"],
  },
  {
    id: "staff-users",
    label: "Staff roles",
    permissions: ["user.read", "role.read", "permission.assign", "user.update"],
  },
  {
    id: "audit",
    label: "Audit log",
    permissions: ["audit_log.read"],
  },
];

export default function SystemAdminPage() {
  const { user, logout } = useAuth();
  const [activeId, setActiveId] = useState("admin-users");
  const userGroup = activeId === "staff-users" ? "staff" : "admin";

  return (
    <AdminWorkbenchShell
      user={user}
      items={SYSTEM_ITEMS}
      activeId={activeId}
      onSelect={setActiveId}
      onLogout={logout}
      pageTitle={activeId === "audit" ? "Audit log" : activeId === "staff-users" ? "Staff roles" : "Admin roles"}
      renderContent={() => (
        <AccessManagementPage
          initialView={activeId === "audit" ? "audit" : "roles"}
          userGroup={activeId === "audit" ? "all" : userGroup}
          hideLogout
        />
      )}
    />
  );
}

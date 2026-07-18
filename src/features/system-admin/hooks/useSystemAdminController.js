import { useCallback, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/components/AuthContext";
import useSystemAdminResources from "./useSystemAdminResources";
import useSystemBranchActions from "./useSystemBranchActions";
import useSystemUserActions from "./useSystemUserActions";

export default function useSystemAdminController({
  SYSTEM_ITEMS,
  EMPTY_USER_FORM,
  EMPTY_USER_EDIT,
  EMPTY_BRANCH_FORM,
  EMPTY_PAGINATION,
  activeLogType = "login",
  initialActiveId = "users",
}) {
  const { user, logout } = useAuth();
  const [activeId, setActiveId] = useState(initialActiveId);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const clearMessage = useCallback(() => setMessage(""), []);
  const clearError = useCallback(() => setError(""), []);
  const resources = useSystemAdminResources({
    activeId,
    activeLogType,
    emptyPagination: EMPTY_PAGINATION,
    enabled: Boolean(user),
    onError: setError,
  });
  const userActions = useSystemUserActions({
    emptyUserEdit: EMPTY_USER_EDIT,
    emptyUserForm: EMPTY_USER_FORM,
    loadData: resources.loadData,
    roles: resources.roles,
    setError,
    setLoading: resources.setLoading,
    setMessage,
    user,
  });
  const branchActions = useSystemBranchActions({
    emptyBranchForm: EMPTY_BRANCH_FORM,
    loadData: resources.loadData,
    setError,
    setLoading: resources.setLoading,
    setMessage,
  });
  const pageTitle = useMemo(
    () => SYSTEM_ITEMS.find((item) => item.id === activeId)?.label || "System Admin",
    [activeId, SYSTEM_ITEMS],
  );
  const managerOptions = useMemo(
    () => resources.users.filter((item) => item.role?.name === "STORE_SUPERVISOR"),
    [resources.users],
  );
  const assignableRoles = useMemo(
    () => resources.roles.filter((item) => item.name !== "SYSTEM_ADMIN"),
    [resources.roles],
  );

  return {
    user,
    logout,
    activeId,
    setActiveId,
    message,
    error,
    clearMessage,
    clearError,
    pageTitle,
    managerOptions,
    assignableRoles,
    ...resources,
    ...userActions,
    ...branchActions,
  };
}

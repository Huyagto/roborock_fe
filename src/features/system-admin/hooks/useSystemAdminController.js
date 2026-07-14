import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { permissionsApi } from "@/features/permissions/api/permissionsApi";
import { useAuth } from "@/features/auth/components/AuthContext";
import { branchSchema, staffCreateSchema, staffEditSchema } from "@/features/workbench/validation/workbenchFormSchemas";

export default function useSystemAdminController({ SYSTEM_ITEMS, EMPTY_USER_FORM, EMPTY_USER_EDIT, EMPTY_BRANCH_FORM, EMPTY_PAGINATION, activeLogType = "login" }) {
  const { user, logout } = useAuth();
  const [activeId, setActiveId] = useState("users");
  const [loading, setLoading] = useState(false);
  const [loadedViewKey, setLoadedViewKey] = useState("");
  const [hasCompletedInitialLoad, setHasCompletedInitialLoad] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [userForm, setUserForm] = useState(EMPTY_USER_FORM);
  const [userEdit, setUserEdit] = useState(EMPTY_USER_EDIT);
  const [branchForm, setBranchForm] = useState(EMPTY_BRANCH_FORM);
  const [loginLogPage, setLoginLogPage] = useState(1);
  const [activityLogPage, setActivityLogPage] = useState(1);
  const [errorLogPage, setErrorLogPage] = useState(1);
  const [loginLogPagination, setLoginLogPagination] = useState(EMPTY_PAGINATION);
  const [activityLogPagination, setActivityLogPagination] = useState(EMPTY_PAGINATION);
  const [errorLogPagination, setErrorLogPagination] = useState(EMPTY_PAGINATION);

  const pageTitle = useMemo(
    () => SYSTEM_ITEMS.find((item) => item.id === activeId)?.label || "System Admin",
    [activeId, SYSTEM_ITEMS],
  );

  const managerOptions = useMemo(
    () => users.filter((item) => item.role?.name !== "CUSTOMER"),
    [users],
  );
  const assignableRoles = useMemo(
    () => roles.filter((item) => item.name !== "SYSTEM_ADMIN"),
    [roles],
  );

  function canAssignBranchesForRole(roleId) {
    const roleName = roles.find((item) => String(item.id) === String(roleId))?.name || "";
    return ["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"].includes(roleName);
  }

  async function loadBaseData() {
    const [nextUsers, nextRoles, nextBranches] = await Promise.all([
      permissionsApi.listUsers({ scope: "backoffice" }),
      permissionsApi.listRoles(),
      permissionsApi.listBranches(),
    ]);

    setUsers(nextUsers || []);
    setRoles(nextRoles || []);
    setBranches(nextBranches || []);
  }

  async function loadLogs() {
    if (activeLogType === "activity") {
      const data = await permissionsApi.listActivityLogs({ limit: 20, page: activityLogPage });
      setActivityLogs(data?.items || []);
      setActivityLogPagination(data?.pagination || EMPTY_PAGINATION);
      return;
    }

    if (activeLogType === "errors") {
      const data = await permissionsApi.listErrorLogs({ limit: 20, page: errorLogPage });
      setErrorLogs(data?.items || []);
      setErrorLogPagination(data?.pagination || EMPTY_PAGINATION);
      return;
    }

    const data = await permissionsApi.listLoginLogs({ limit: 20, page: loginLogPage });
    setLoginLogs(data?.items || []);
    setLoginLogPagination(data?.pagination || EMPTY_PAGINATION);
  }

  async function loadData() {
    if (!["users", "branches", "logs"].includes(activeId)) return;
    setLoading(true);
    setError("");
    try {
      if (activeId === "users") {
        await loadBaseData();
      } else if (activeId === "branches") {
        const [nextUsers, nextBranches] = await Promise.all([
          permissionsApi.listUsers({ scope: "backoffice" }),
          permissionsApi.listBranches(),
        ]);
        setUsers(nextUsers || []);
        setBranches(nextBranches || []);
      } else if (activeId === "logs") {
        await loadLogs();
      }
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoadedViewKey(activeId === "logs" ? `logs:${activeLogType}:${activeLogPage}` : activeId);
      setHasCompletedInitialLoad(true);
      setLoading(false);
    }
  }
  const loadDataEvent = useEffectEvent(loadData);
  const activeLogPage = activeLogType === "activity"
    ? activityLogPage
    : activeLogType === "errors"
      ? errorLogPage
      : loginLogPage;
  const hasUser = Boolean(user);
  const currentViewKey = activeId === "logs"
    ? `logs:${activeLogType}:${activeLogPage}`
    : ["users", "branches"].includes(activeId)
      ? activeId
      : "";
  const viewLoading = loading || Boolean(currentViewKey && currentViewKey !== loadedViewKey);
  const initialLoading = !hasCompletedInitialLoad && Boolean(currentViewKey && currentViewKey !== loadedViewKey);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDataEvent();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeId, activeLogType, activeLogPage, hasUser]);

  function startUserEdit(row) {
    if (row.role?.name === "SYSTEM_ADMIN") {
      setError("Tài khoản System Admin được bảo vệ và không chỉnh sửa tại màn này.");
      return;
    }
    setUserEdit({
      userId: String(row.id),
      fullName: row.fullName || "",
      email: row.email || "",
      password: "",
      roleId: String(row.role?.id || ""),
      status: row.status || "ACTIVE",
      branchIds: row.branches?.slice(0, 1).map((branch) => Number(branch.id)) || [],
    });
  }

  function cancelUserEdit() {
    setUserEdit(EMPTY_USER_EDIT);
  }

  function toggleUserBranch(branchId) {
    setUserEdit((current) => ({
      ...current,
      branchIds: branchId ? [Number(branchId)] : [],
    }));
  }

  async function saveUserEdit() {
    if (!userEdit.userId || !userEdit.roleId) return;
    const validation = staffEditSchema.safeParse(userEdit);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu người dùng không hợp lệ."); return; }
    if (canAssignBranchesForRole(userEdit.roleId) && userEdit.branchIds.length !== 1) {
      setError("Mỗi staff hoặc store supervisor phải được gán đúng 1 chi nhánh.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.updateUser(userEdit.userId, {
        fullName: userEdit.fullName,
        email: userEdit.email,
        status: userEdit.status,
        ...(userEdit.password ? { password: userEdit.password } : {}),
      });
      await permissionsApi.updateUserRole(userEdit.userId, Number(userEdit.roleId));
      await permissionsApi.replaceUserBranches(
        userEdit.userId,
        canAssignBranchesForRole(userEdit.roleId) ? userEdit.branchIds : [],
      );
      setMessage("Đã cập nhật tài khoản người dùng.");
      cancelUserEdit();
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleUserStatus(row) {
    if (row.role?.name === "SYSTEM_ADMIN" || Number(row.id) === Number(user?.id)) {
      setError("Không thể khóa tài khoản System Admin đang được bảo vệ.");
      return;
    }
    const nextStatus = row.status === "ACTIVE" ? "BANNED" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.updateUser(row.id, { status: nextStatus });
      setMessage(nextStatus === "ACTIVE" ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản.");
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitUserCreate() {
    if (!userForm.roleId) return;
    const validation = staffCreateSchema.safeParse(userForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu người dùng không hợp lệ."); return; }
    if (canAssignBranchesForRole(userForm.roleId) && userForm.branchIds.length !== 1) {
      setError("Mỗi staff hoặc store supervisor phải được gán đúng 1 chi nhánh.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.createUser({
        ...userForm,
        roleId: Number(userForm.roleId),
        branchIds: canAssignBranchesForRole(userForm.roleId) ? userForm.branchIds : [],
      });
      setUserForm(EMPTY_USER_FORM);
      setMessage("Đã tạo tài khoản người dùng.");
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitBranch() {
    const validation = branchSchema.safeParse(branchForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu chi nhánh không hợp lệ."); return; }
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        name: branchForm.name,
        address: branchForm.address,
        city: branchForm.city,
        district: branchForm.district,
        phone: branchForm.phone,
        email: branchForm.email,
        openingHours: branchForm.openingHours,
        managerId: branchForm.managerId ? Number(branchForm.managerId) : undefined,
        sortOrder: Number(branchForm.sortOrder || 0),
        status: branchForm.status,
      };

      if (branchForm.id) {
        await permissionsApi.updateBranch(branchForm.id, payload);
        setMessage("Đã cập nhật chi nhánh.");
      } else {
        await permissionsApi.createBranch(payload);
        setMessage("Đã tạo chi nhánh mới.");
      }

      setBranchForm(EMPTY_BRANCH_FORM);
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function startBranchEdit(branch) {
    setBranchForm({
      id: String(branch.id),
      name: branch.name || "",
      address: branch.address || "",
      city: branch.city || "",
      district: branch.district || "",
      phone: branch.phone || "",
      email: branch.email || "",
      openingHours: branch.openingHours || "",
      managerId: String(branch.manager?.id || ""),
      sortOrder: String(branch.sortOrder || 0),
      status: branch.status || "ACTIVE",
    });
  }

  async function toggleBranchStatus(branch) {
    const nextStatus = branch.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await permissionsApi.updateBranch(branch.id, { status: nextStatus });
      setMessage(nextStatus === "ACTIVE" ? "Đã mở lại chi nhánh." : "Đã tạm ngừng chi nhánh.");
      await loadData();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  return { user, logout, activeId, setActiveId, loading: viewLoading, initialLoading, message, error, pageTitle, managerOptions, assignableRoles, canAssignBranchesForRole, branches, users, userForm, setUserForm, userEdit, setUserEdit, branchForm, setBranchForm, loginLogs, activityLogs, errorLogs, loginLogPagination, activityLogPagination, errorLogPagination, setLoginLogPage, setActivityLogPage, setErrorLogPage, submitUserCreate, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit, toggleUserStatus, submitBranch, startBranchEdit, toggleBranchStatus };
}

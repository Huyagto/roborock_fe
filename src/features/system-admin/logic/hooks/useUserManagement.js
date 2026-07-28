import { useEffect, useMemo, useState } from "react";
import { permissionsApi } from "@/features/permissions/logic/api/permissionsApi";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";
import { staffCreateSchema, staffEditSchema } from "@/features/permissions/logic/model/userManagementSchemas";

const EMPTY_EMPLOYEE_EDIT = {
  userId: "",
  fullName: "",
  email: "",
  roleId: "",
  status: "ACTIVE",
  branchIds: [],
  password: "",
};

const MANAGEABLE_STAFF_ROLE_NAMES = new Set([
  "POS_STAFF",
  "CUSTOMER_SERVICE_STAFF",
  "WAREHOUSE_STAFF",
  "TECHNICAL_STAFF",
  "STORE_SUPERVISOR",
]);

const EMPTY_USER_CREATE_FORM = {
  fullName: "",
  email: "",
  password: "",
  roleId: "",
  status: "ACTIVE",
  branchIds: [],
};

export default function useUserManagement({
  can,
  roles,
  users,
  scopedUsers,
  setUsers,
  setLoading,
  setMessage,
  setError,
}) {
  const [employeeEdit, setEmployeeEdit] = useState(EMPTY_EMPLOYEE_EDIT);
  const [userCreateForm, setUserCreateForm] = useState(EMPTY_USER_CREATE_FORM);
  const [userBranchFilter, setUserBranchFilter] = useState("");

  const roleOptions = useMemo(() => {
    if (roles.length) return roles;

    const map = new Map();
    users.forEach((item) => {
      if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
    });
    return [...map.values()];
  }, [roles, users]);

  const assignableRoleOptions = useMemo(
    () => roleOptions.filter((role) => MANAGEABLE_STAFF_ROLE_NAMES.has(String(role.name || ""))),
    [roleOptions],
  );

  const manageableUsers = useMemo(
    () => scopedUsers.filter((item) => MANAGEABLE_STAFF_ROLE_NAMES.has(String(item.role?.name || ""))),
    [scopedUsers],
  );

  const visibleUsers = useMemo(() => {
    if (!userBranchFilter) return manageableUsers;
    return manageableUsers.filter((item) => (
      (item.branches || []).some((branch) => String(branch.id || branch.branchId) === String(userBranchFilter))
    ));
  }, [manageableUsers, userBranchFilter]);

  useEffect(() => {
    if (userCreateForm.roleId || !assignableRoleOptions.length) return;
    window.setTimeout(() => {
      setUserCreateForm((current) => ({
        ...current,
        roleId: String(assignableRoleOptions[0]?.id || ""),
      }));
    }, 0);
  }, [assignableRoleOptions, userCreateForm.roleId]);

  function startEmployeeEdit(employee) {
    setEmployeeEdit({
      userId: employee?.id ? String(employee.id) : "",
      fullName: employee?.fullName || "",
      email: employee?.email || "",
      roleId: employee?.role?.id ? String(employee.role.id) : "",
      status: employee?.status || "ACTIVE",
      branchIds: employee?.branches?.slice(0, 1).map((branch) => Number(branch.id)) || [],
      password: "",
    });
  }

  function cancelEmployeeEdit() {
    setEmployeeEdit(EMPTY_EMPLOYEE_EDIT);
  }

  function toggleEmployeeBranch(branchId) {
    setEmployeeEdit((current) => ({
      ...current,
      branchIds: branchId ? [Number(branchId)] : [],
    }));
  }

  async function saveEmployeeEdit() {
    if (!can("user.update") || !employeeEdit.userId) return;
    const validation = staffEditSchema.safeParse(employeeEdit);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu nhân viên không hợp lệ."); return; }
    if (employeeEdit.branchIds.length !== 1) {
      setError("Vui lòng chọn đúng 1 chi nhánh cho nhân viên.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");

    try {
      let updatedUser = users.find((item) => String(item.id) === String(employeeEdit.userId));

      updatedUser = await permissionsApi.updateUser(employeeEdit.userId, {
        fullName: employeeEdit.fullName.trim(),
        email: employeeEdit.email.trim(),
        status: employeeEdit.status,
        ...(employeeEdit.password.trim() ? { password: employeeEdit.password.trim() } : {}),
      });

      if (employeeEdit.roleId && String(updatedUser?.role?.id || "") !== String(employeeEdit.roleId)) {
        updatedUser = await permissionsApi.updateUserRole(employeeEdit.userId, Number(employeeEdit.roleId));
      }

      updatedUser = normalizeWorkbenchData(await permissionsApi.replaceUserBranches(employeeEdit.userId, employeeEdit.branchIds));
      setUsers((current) => current.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
      setMessage("Da cap nhat thong tin, vai tro va chi nhanh cho nhan vien.");
      cancelEmployeeEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitUserCreate() {
    if (!can("user.update")) return;
    const validation = staffCreateSchema.safeParse(userCreateForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu nhân viên không hợp lệ."); return; }
    if (!userCreateForm.fullName.trim() || !userCreateForm.email.trim() || !userCreateForm.password.trim() || !userCreateForm.roleId) {
      setError("Vui lòng nhập đầy đủ họ tên, email, mật khẩu và vai trò cho nhân viên.");
      return;
    }
    if (userCreateForm.branchIds.length !== 1) {
      setError("Vui lòng chọn đúng 1 chi nhánh cho nhân viên.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = normalizeWorkbenchData(await permissionsApi.createUser({
        fullName: userCreateForm.fullName.trim(),
        email: userCreateForm.email.trim(),
        password: userCreateForm.password.trim(),
        roleId: Number(userCreateForm.roleId),
        status: userCreateForm.status,
        branchIds: userCreateForm.branchIds,
      }));
      setUsers((current) => [created, ...current]);
      setUserCreateForm({
        ...EMPTY_USER_CREATE_FORM,
        roleId: assignableRoleOptions[0]?.id ? String(assignableRoleOptions[0].id) : "",
      });
      setMessage("Da tao tai khoan nhan vien.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleEmployeeStatus(user) {
    if (!can("user.update")) return;
    const nextStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = normalizeWorkbenchData(await permissionsApi.updateUser(user.id, { status: nextStatus }));
      setUsers((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(nextStatus === "ACTIVE" ? "Da mo khoa tai khoan nhan vien." : "Da khoa tai khoan nhan vien.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    employeeEdit,
    setEmployeeEdit,
    userCreateForm,
    setUserCreateForm,
    userBranchFilter,
    setUserBranchFilter,
    assignableRoleOptions,
    visibleUsers,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitUserCreate,
    toggleEmployeeStatus,
  };
}

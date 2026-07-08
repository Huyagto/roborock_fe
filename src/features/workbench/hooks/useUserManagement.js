import { useEffect, useMemo, useState } from "react";
import { permissionsApi } from "@/features/permissions/api";
import { MANAGEABLE_STAFF_ROLE_NAMES } from "@/features/workbench/utils/workbenchShared";

const EMPTY_EMPLOYEE_EDIT = {
  userId: "",
  fullName: "",
  email: "",
  roleId: "",
  status: "ACTIVE",
  branchIds: [],
  password: "",
};

const EMPTY_HR_USER_FORM = {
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
  const [hrUserForm, setHrUserForm] = useState(EMPTY_HR_USER_FORM);
  const [hrEmployeeBranchFilter, setHrEmployeeBranchFilter] = useState("");

  const roleOptions = useMemo(() => {
    if (roles.length) return roles;

    const map = new Map();
    users.forEach((item) => {
      if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
    });
    return [...map.values()];
  }, [roles, users]);

  const hrAssignableRoleOptions = useMemo(
    () => roleOptions.filter((role) => MANAGEABLE_STAFF_ROLE_NAMES.has(String(role.name || ""))),
    [roleOptions],
  );

  const hrManagedUsers = useMemo(
    () => scopedUsers.filter((item) => MANAGEABLE_STAFF_ROLE_NAMES.has(String(item.role?.name || ""))),
    [scopedUsers],
  );

  const hrVisibleUsers = useMemo(() => {
    if (!hrEmployeeBranchFilter) return hrManagedUsers;
    return hrManagedUsers.filter((item) => (
      (item.branches || []).some((branch) => String(branch.id || branch.branchId) === String(hrEmployeeBranchFilter))
    ));
  }, [hrEmployeeBranchFilter, hrManagedUsers]);

  useEffect(() => {
    if (hrUserForm.roleId || !hrAssignableRoleOptions.length) return;
    window.setTimeout(() => {
      setHrUserForm((current) => ({
        ...current,
        roleId: String(hrAssignableRoleOptions[0]?.id || ""),
      }));
    }, 0);
  }, [hrAssignableRoleOptions, hrUserForm.roleId]);

  function startEmployeeEdit(employee) {
    setEmployeeEdit({
      userId: employee?.id ? String(employee.id) : "",
      fullName: employee?.fullName || "",
      email: employee?.email || "",
      roleId: employee?.role?.id ? String(employee.role.id) : "",
      status: employee?.status || "ACTIVE",
      branchIds: employee?.branches?.map((branch) => Number(branch.id)) || [],
      password: "",
    });
  }

  function cancelEmployeeEdit() {
    setEmployeeEdit(EMPTY_EMPLOYEE_EDIT);
  }

  function toggleEmployeeBranch(branchId) {
    setEmployeeEdit((current) => {
      const numericBranchId = Number(branchId);
      const exists = current.branchIds.includes(numericBranchId);
      return {
        ...current,
        branchIds: exists
          ? current.branchIds.filter((item) => item !== numericBranchId)
          : [...current.branchIds, numericBranchId],
      };
    });
  }

  async function saveEmployeeEdit() {
    if (!can("user.update") || !employeeEdit.userId) return;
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

      updatedUser = await permissionsApi.replaceUserBranches(employeeEdit.userId, employeeEdit.branchIds);
      setUsers((current) => current.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
      setMessage("Da cap nhat thong tin, vai tro va chi nhanh cho nhan vien.");
      cancelEmployeeEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitHrUserCreate() {
    if (!can("user.update")) return;
    if (!hrUserForm.fullName.trim() || !hrUserForm.email.trim() || !hrUserForm.password.trim() || !hrUserForm.roleId) {
      setError("Vui long nhap day du ho ten, email, mat khau va role cho nhan vien.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await permissionsApi.createUser({
        fullName: hrUserForm.fullName.trim(),
        email: hrUserForm.email.trim(),
        password: hrUserForm.password.trim(),
        roleId: Number(hrUserForm.roleId),
        status: hrUserForm.status,
        branchIds: hrUserForm.branchIds,
      });
      setUsers((current) => [created, ...current]);
      setHrUserForm({
        ...EMPTY_HR_USER_FORM,
        roleId: hrAssignableRoleOptions[0]?.id ? String(hrAssignableRoleOptions[0].id) : "",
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
      const updated = await permissionsApi.updateUser(user.id, { status: nextStatus });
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
    hrUserForm,
    setHrUserForm,
    hrEmployeeBranchFilter,
    setHrEmployeeBranchFilter,
    hrAssignableRoleOptions,
    hrVisibleUsers,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitHrUserCreate,
    toggleEmployeeStatus,
  };
}

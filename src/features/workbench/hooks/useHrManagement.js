import { useEffect, useMemo, useState } from "react";
import { permissionsApi } from "@/features/permissions/api";
import hrApi from "@/features/workbench/api/hrApi";
import { HR_MANAGEABLE_ROLE_NAMES, isValidEmail, isValidVietnamPhone } from "@/features/workbench/utils/workbenchShared";

const EMPTY_CANDIDATE_FORM = {
  fullName: "",
  email: "",
  phone: "",
  position: "",
  notes: "",
};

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

export default function useHrManagement({
  can,
  canUseHrViews,
  roles,
  users,
  branches,
  scopedUsers,
  setUsers,
  setCandidates,
  setLoading,
  setMessage,
  setError,
}) {
  const [candidateForm, setCandidateForm] = useState(EMPTY_CANDIDATE_FORM);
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
    () => roleOptions.filter((role) => HR_MANAGEABLE_ROLE_NAMES.has(String(role.name || ""))),
    [roleOptions],
  );

  const hrManagedUsers = useMemo(() => {
    if (!canUseHrViews) return scopedUsers;
    return scopedUsers.filter((item) => HR_MANAGEABLE_ROLE_NAMES.has(String(item.role?.name || "")));
  }, [canUseHrViews, scopedUsers]);

  const hrVisibleUsers = useMemo(() => {
    if (!canUseHrViews) return scopedUsers;
    if (!hrEmployeeBranchFilter) return hrManagedUsers;
    return hrManagedUsers.filter((item) => (
      (item.branches || []).some((branch) => String(branch.id || branch.branchId) === String(hrEmployeeBranchFilter))
    ));
  }, [canUseHrViews, hrEmployeeBranchFilter, hrManagedUsers, scopedUsers]);

  const hrShiftStaffOptions = useMemo(() => {
    if (!canUseHrViews) return [];
    return users.filter((item) => HR_MANAGEABLE_ROLE_NAMES.has(String(item.role?.name || "")));
  }, [canUseHrViews, users]);

  useEffect(() => {
    if (!canUseHrViews) return;
    if (hrUserForm.roleId || !hrAssignableRoleOptions.length) return;
    window.setTimeout(() => {
      setHrUserForm((current) => ({
        ...current,
        roleId: String(hrAssignableRoleOptions[0]?.id || ""),
      }));
    }, 0);
  }, [canUseHrViews, hrAssignableRoleOptions, hrUserForm.roleId]);

  useEffect(() => {
    if (!canUseHrViews) return;
    if (candidateForm.position || !hrAssignableRoleOptions.length) return;
    window.setTimeout(() => {
      setCandidateForm((current) => ({
        ...current,
        position: hrAssignableRoleOptions[0]?.name || "",
      }));
    }, 0);
  }, [canUseHrViews, candidateForm.position, hrAssignableRoleOptions]);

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
      setMessage("Đã cập nhật thông tin, vai trò và chi nhánh cho nhân viên.");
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
      setError("Vui lòng nhập đầy đủ họ tên, email, mật khẩu và role cho nhân viên.");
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
      setMessage("Đã tạo tài khoản nhân viên.");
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
      setMessage(nextStatus === "ACTIVE" ? "Đã mở khóa tài khoản nhân viên." : "Đã khóa tài khoản nhân viên.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitCandidate() {
    if (!can("hr.recruitment.create")) return;
    if (!candidateForm.fullName.trim()) {
      setError("Vui lòng nhập họ tên ứng viên.");
      return;
    }
    if (!isValidEmail(candidateForm.email)) {
      setError("Email ứng viên không hợp lệ.");
      return;
    }
    if (!isValidVietnamPhone(candidateForm.phone)) {
      setError("Số điện thoại ứng viên không hợp lệ.");
      return;
    }
    if (!candidateForm.position.trim()) {
      setError("Vui lòng chọn vị trí ứng tuyển.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await hrApi.createCandidate({
        ...candidateForm,
        fullName: candidateForm.fullName.trim(),
        email: candidateForm.email.trim().toLowerCase(),
        phone: candidateForm.phone.trim(),
        position: candidateForm.position.trim(),
        notes: candidateForm.notes.trim(),
      });
      setCandidates((current) => [created, ...current]);
      setCandidateForm({
        ...EMPTY_CANDIDATE_FORM,
        position: hrAssignableRoleOptions[0]?.name || "",
      });
      setMessage("Đã thêm ứng viên.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    candidateForm,
    setCandidateForm,
    employeeEdit,
    setEmployeeEdit,
    hrUserForm,
    setHrUserForm,
    hrEmployeeBranchFilter,
    setHrEmployeeBranchFilter,
    hrAssignableRoleOptions,
    hrVisibleUsers,
    hrShiftStaffOptions,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitHrUserCreate,
    toggleEmployeeStatus,
    submitCandidate,
  };
}

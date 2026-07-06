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

function buildCandidateForm(candidate) {
  return {
    fullName: candidate?.fullName || "",
    email: candidate?.email || "",
    phone: candidate?.phone || "",
    position: candidate?.position || "",
    notes: candidate?.notes || "",
  };
}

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
  const [candidateEditId, setCandidateEditId] = useState("");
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

  function startCandidateEdit(candidate) {
    setCandidateEditId(candidate?.id ? String(candidate.id) : "");
    setCandidateForm(buildCandidateForm(candidate));
  }

  function cancelCandidateEdit() {
    setCandidateEditId("");
    setCandidateForm({
      ...EMPTY_CANDIDATE_FORM,
      position: hrAssignableRoleOptions[0]?.name || "",
    });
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
      setMessage("ÄÃ£ cáº­p nháº­t thÃ´ng tin, vai trÃ² vÃ  chi nhÃ¡nh cho nhÃ¢n viÃªn.");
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
      setError("Vui lÃ²ng nháº­p Ä‘áº§y Ä‘á»§ há» tÃªn, email, máº­t kháº©u vÃ  role cho nhÃ¢n viÃªn.");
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
      setMessage("ÄÃ£ táº¡o tÃ i khoáº£n nhÃ¢n viÃªn.");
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
      setMessage(nextStatus === "ACTIVE" ? "ÄÃ£ má»Ÿ khÃ³a tÃ i khoáº£n nhÃ¢n viÃªn." : "ÄÃ£ khÃ³a tÃ i khoáº£n nhÃ¢n viÃªn.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitCandidate() {
    const isEditing = Boolean(candidateEditId);
    if (isEditing) {
      if (!can("hr.recruitment.update") && !can("hr.recruitment.create")) return;
    } else if (!can("hr.recruitment.create")) return;
    if (!candidateForm.fullName.trim()) {
      setError("Vui lÃ²ng nháº­p há» tÃªn á»©ng viÃªn.");
      return;
    }
    if (!isValidEmail(candidateForm.email)) {
      setError("Email á»©ng viÃªn khÃ´ng há»£p lá»‡.");
      return;
    }
    if (!isValidVietnamPhone(candidateForm.phone)) {
      setError("Sá»‘ Ä‘iá»‡n thoáº¡i á»©ng viÃªn khÃ´ng há»£p lá»‡.");
      return;
    }
    if (!candidateForm.position.trim()) {
      setError("Vui lÃ²ng chá»n vá»‹ trÃ­ á»©ng tuyá»ƒn.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...candidateForm,
        fullName: candidateForm.fullName.trim(),
        email: candidateForm.email.trim().toLowerCase(),
        phone: candidateForm.phone.trim(),
        position: candidateForm.position.trim(),
        notes: candidateForm.notes.trim(),
      };
      if (isEditing) {
        const updated = await hrApi.updateCandidate(candidateEditId, payload);
        setCandidates((current) => current.map((item) => (String(item.id) === String(updated.id) ? updated : item)));
        setMessage("Da cap nhat ho so ung vien.");
      } else {
        const created = await hrApi.createCandidate(payload);
        setCandidates((current) => [created, ...current]);
        setMessage("Da them ung vien.");
      }
      cancelCandidateEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteCandidate(candidate) {
    const candidateId = candidate?.id;
    if (!candidateId) return;
    if (!can("hr.recruitment.delete") && !can("hr.recruitment.create")) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await hrApi.removeCandidate(candidateId);
      setCandidates((current) => current.filter((item) => String(item.id) !== String(candidateId)));
      if (String(candidateEditId) === String(candidateId)) {
        cancelCandidateEdit();
      }
      setMessage("Da xoa ho so ung vien.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    candidateForm,
    setCandidateForm,
    candidateEditId,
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
    startCandidateEdit,
    cancelCandidateEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitHrUserCreate,
    toggleEmployeeStatus,
    submitCandidate,
    deleteCandidate,
  };
}


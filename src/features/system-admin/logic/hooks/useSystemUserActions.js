import { useState } from "react";
import { permissionsApi } from "@/features/permissions/logic/api/permissionsApi";
import { staffCreateSchema, staffEditSchema } from "@/features/permissions/logic/model/userManagementSchemas";

const BRANCH_SCOPED_ROLES = new Set([
  "POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR",
]);

export default function useSystemUserActions({
  emptyUserEdit,
  emptyUserForm,
  loadData,
  roles,
  setError,
  setLoading,
  setMessage,
  user,
}) {
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [userEdit, setUserEdit] = useState(emptyUserEdit);
  const canAssignBranchesForRole = (roleId) => BRANCH_SCOPED_ROLES.has(
    roles.find((item) => String(item.id) === String(roleId))?.name || "",
  );
  const failValidation = (validation) => {
    if (validation.success) return false;
    setError(validation.error.issues[0]?.message || "Dữ liệu người dùng không hợp lệ.");
    return true;
  };

  function startUserEdit(row) {
    if (row.role?.name === "SYSTEM_ADMIN") {
      setError("Tài khoản quản trị hệ thống được bảo vệ và không chỉnh sửa tại màn này.");
      return;
    }
    setUserEdit({
      userId: String(row.id), fullName: row.fullName || "", email: row.email || "", password: "",
      roleId: String(row.role?.id || ""), status: row.status || "ACTIVE",
      branchIds: row.branches?.filter((branch) => branch.status === "ACTIVE").slice(0, 1).map((branch) => Number(branch.id)) || [],
    });
  }
  const cancelUserEdit = () => setUserEdit(emptyUserEdit);
  const toggleUserBranch = (branchId) => setUserEdit((current) => ({
    ...current,
    branchIds: branchId ? [Number(branchId)] : [],
  }));

  async function saveUserEdit() {
    if (!userEdit.userId || !userEdit.roleId || failValidation(staffEditSchema.safeParse(userEdit))) return;
    if (canAssignBranchesForRole(userEdit.roleId) && userEdit.branchIds.length !== 1) {
      setError("Mỗi staff hoặc store supervisor phải được gán đúng 1 chi nhánh.");
      return;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      await permissionsApi.updateUser(userEdit.userId, {
        fullName: userEdit.fullName, email: userEdit.email, status: userEdit.status,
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
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function toggleUserStatus(row) {
    if (row.role?.name === "SYSTEM_ADMIN" || Number(row.id) === Number(user?.id)) {
      setError("Không thể khóa tài khoản quản trị hệ thống đang được bảo vệ.");
      return;
    }
    const status = row.status === "ACTIVE" ? "BANNED" : "ACTIVE";
    setLoading(true); setMessage(""); setError("");
    try {
      await permissionsApi.updateUser(row.id, { status });
      setMessage(status === "ACTIVE" ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản.");
      await loadData();
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function submitUserCreate() {
    if (!userForm.roleId || failValidation(staffCreateSchema.safeParse(userForm))) return;
    if (canAssignBranchesForRole(userForm.roleId) && userForm.branchIds.length !== 1) {
      setError("Mỗi staff hoặc store supervisor phải được gán đúng 1 chi nhánh.");
      return;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      await permissionsApi.createUser({
        ...userForm,
        roleId: Number(userForm.roleId),
        branchIds: canAssignBranchesForRole(userForm.roleId) ? userForm.branchIds : [],
      });
      setUserForm(emptyUserForm);
      setMessage("Đã tạo tài khoản người dùng.");
      await loadData();
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  return {
    userForm, setUserForm, userEdit, setUserEdit, canAssignBranchesForRole,
    startUserEdit, cancelUserEdit, toggleUserBranch, saveUserEdit, toggleUserStatus, submitUserCreate,
  };
}

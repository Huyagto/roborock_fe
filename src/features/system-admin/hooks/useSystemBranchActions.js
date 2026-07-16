import { useState } from "react";
import { permissionsApi } from "@/features/permissions/api/permissionsApi";
import { branchSchema } from "@/features/permissions/model/userManagementSchemas";

export default function useSystemBranchActions({ emptyBranchForm, loadData, setError, setLoading, setMessage }) {
  const [branchForm, setBranchForm] = useState(emptyBranchForm);

  async function submitBranch() {
    const validation = branchSchema.safeParse(branchForm);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Dữ liệu chi nhánh không hợp lệ.");
      return;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      const payload = {
        name: branchForm.name, address: branchForm.address, city: branchForm.city,
        district: branchForm.district, phone: branchForm.phone, email: branchForm.email,
        openingHours: branchForm.openingHours,
        managerId: branchForm.managerId ? Number(branchForm.managerId) : undefined,
        sortOrder: Number(branchForm.sortOrder || 0), status: branchForm.status,
      };
      if (branchForm.id) {
        await permissionsApi.updateBranch(branchForm.id, payload);
        setMessage("Đã cập nhật chi nhánh.");
      } else {
        await permissionsApi.createBranch(payload);
        setMessage("Đã tạo chi nhánh mới.");
      }
      setBranchForm(emptyBranchForm);
      await loadData();
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  function startBranchEdit(branch) {
    setBranchForm({
      id: String(branch.id), name: branch.name || "", address: branch.address || "",
      city: branch.city || "", district: branch.district || "", phone: branch.phone || "",
      email: branch.email || "", openingHours: branch.openingHours || "",
      managerId: String(branch.manager?.id || ""), sortOrder: String(branch.sortOrder || 0),
      status: branch.status || "ACTIVE",
    });
  }

  async function toggleBranchStatus(branch) {
    const status = branch.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true); setMessage(""); setError("");
    try {
      await permissionsApi.updateBranch(branch.id, { status });
      setMessage(status === "ACTIVE" ? "Đã mở lại chi nhánh." : "Đã tạm ngừng chi nhánh.");
      await loadData();
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  return { branchForm, setBranchForm, submitBranch, startBranchEdit, toggleBranchStatus };
}

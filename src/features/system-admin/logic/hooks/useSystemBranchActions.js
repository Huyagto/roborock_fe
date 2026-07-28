import { useState } from "react";
import { permissionsApi } from "@/features/permissions/logic/api/permissionsApi";
import { branchSchema } from "@/features/permissions/logic/model/userManagementSchemas";
import { splitVietnameseAddress } from "@/features/customer/address/logic/model/addressParsing";

export default function useSystemBranchActions({ emptyBranchForm, loadData, setError, setLoading, setMessage }) {
  const [branchForm, setBranchForm] = useState(emptyBranchForm);

  async function submitBranch() {
    const addressLine = branchForm.addressLine.trim();
    if (!addressLine || !branchForm.city || !branchForm.district) {
      setError("Vui lòng chọn đầy đủ tỉnh/thành phố, phường/xã và nhập số nhà, tên đường.");
      return false;
    }
    const address = [addressLine, branchForm.district, branchForm.city].filter(Boolean).join(", ");
    const validation = branchSchema.safeParse({ ...branchForm, address });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Dữ liệu chi nhánh không hợp lệ.");
      return false;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      const payload = {
        name: branchForm.name, address, city: branchForm.city,
        district: branchForm.district, phone: branchForm.phone, email: branchForm.email,
        managerId: branchForm.managerId ? Number(branchForm.managerId) : null,
        status: branchForm.status,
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
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally { setLoading(false); }
  }

  function startBranchEdit(branch) {
    const parsedAddress = splitVietnameseAddress(branch.address);
    setBranchForm({
      id: String(branch.id), name: branch.name || "", address: branch.address || "",
      addressLine: parsedAddress.street || branch.address || "",
      city: branch.city || "", district: branch.district || "", phone: branch.phone || "",
      provinceCode: "", wardCode: "", email: branch.email || "",
      managerId: String(branch.manager?.id || ""),
      status: branch.status || "ACTIVE",
    });
  }

  function resetBranchForm() {
    setBranchForm(emptyBranchForm);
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

  return { branchForm, setBranchForm, submitBranch, startBranchEdit, resetBranchForm, toggleBranchStatus };
}

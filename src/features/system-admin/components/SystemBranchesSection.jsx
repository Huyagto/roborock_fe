"use client";

import { useEffect, useMemo, useState } from "react";
import useVietnamAdministrativeAreas from "@/features/customer/address/logic/hooks/useVietnamAdministrativeAreas";
import SearchableSelect from "@/features/customer/profile/ui/SearchableSelect";
import styles from "@/features/system-admin/styles/SystemAdmin.module.css";
import useTaskView from "@/shared/hooks/useTaskView";

const BRANCH_STATUS_LABELS = { ACTIVE: "Đang hoạt động", INACTIVE: "Tạm ngưng" };

function normalizedLocationName(value = "") {
  return String(value)
    .trim()
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function matchesLocationName(left, right) {
  return normalizedLocationName(left) === normalizedLocationName(right);
}

function getManagerDisplayName(manager) {
  const name = String(manager?.fullName || "").trim();
  return /^Store Supervisor(?: Quan \d+)?$/i.test(name) ? "Giám sát chi nhánh" : name || "-";
}

export default function SystemBranchesSection({ Table, branchForm, setBranchForm, managerOptions, submitBranch, loading, branches, startBranchEdit, resetBranchForm, toggleBranchStatus }) {
  const [view, setView] = useTaskView(["list", "create", "edit"]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const { provinces, wards, loading: locationLoading, error: locationError } = useVietnamAdministrativeAreas(branchForm.provinceCode, view !== "list");
  const availableManagerOptions = useMemo(() => managerOptions.filter((manager) => !branches.some((branch) => (
    String(branch.manager?.id || "") === String(manager.id)
    && String(branch.id) !== String(branchForm.id)
  ))), [branchForm.id, branches, managerOptions]);
  const filteredBranches = useMemo(() => statusFilter === "ALL"
    ? branches
    : branches.filter((branch) => branch.status === statusFilter), [branches, statusFilter]);

  useEffect(() => {
    if (branchForm.provinceCode || !branchForm.city || !provinces.length) return;
    const province = provinces.find((item) => matchesLocationName(item.name, branchForm.city));
    if (province) setBranchForm((current) => ({ ...current, provinceCode: String(province.code) }));
  }, [branchForm.city, branchForm.provinceCode, provinces, setBranchForm]);

  useEffect(() => {
    if (branchForm.wardCode || !branchForm.district || !wards.length) return;
    const ward = wards.find((item) => matchesLocationName(item.name, branchForm.district));
    if (ward) setBranchForm((current) => ({ ...current, wardCode: String(ward.code) }));
  }, [branchForm.district, branchForm.wardCode, setBranchForm, wards]);

  const openEdit = (branch) => { startBranchEdit(branch); setView("edit"); };

  const saveBranch = async () => {
    const succeeded = await submitBranch();
    if (succeeded) setView("list");
  };

  const selectProvince = (code) => {
    const province = provinces.find((item) => String(item.code) === code);
    setBranchForm((current) => ({
      ...current,
      provinceCode: code,
      city: province?.name || "",
      wardCode: "",
      district: "",
    }));
  };

  const selectWard = (code) => {
    const ward = wards.find((item) => String(item.code) === code);
    setBranchForm((current) => ({
      ...current,
      wardCode: code,
      district: ward?.name || "",
    }));
  };

  return (
    <section className={styles.stack}>
      {view !== "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý chi nhánh</h2>
            <p>Tạo, chỉnh sửa và đóng/mở chi nhánh trong hệ thống.</p>
          </div><button type="button" onClick={() => setView("list")}>Quay lại danh sách</button>
        </div>
        <div className={styles.formGrid}>
          <label>Tên chi nhánh<input value={branchForm.name} onChange={(event) => setBranchForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label>
            Tỉnh/Thành phố
            <SearchableSelect id="branch-province" options={provinces} value={branchForm.provinceCode} onChange={selectProvince} placeholder="Chọn tỉnh/thành phố" loading={locationLoading.provinces} disabled={loading} />
          </label>
          <label>
            Phường/Xã/Đặc khu
            <SearchableSelect id="branch-ward" options={wards} value={branchForm.wardCode} onChange={selectWard} placeholder="Chọn phường/xã/đặc khu" loading={locationLoading.wards} disabled={loading || !branchForm.provinceCode} />
          </label>
          <label>Số nhà, tên đường<input value={branchForm.addressLine} placeholder="Ví dụ: 123 Nguyễn Trãi" onChange={(event) => setBranchForm((current) => ({ ...current, addressLine: event.target.value }))} /></label>
          <label>Điện thoại<input value={branchForm.phone} onChange={(event) => setBranchForm((current) => ({ ...current, phone: event.target.value }))} /></label>
          <label>Email<input value={branchForm.email} onChange={(event) => setBranchForm((current) => ({ ...current, email: event.target.value }))} /></label>
          <label>
            Quản lý
            <select value={branchForm.managerId} onChange={(event) => setBranchForm((current) => ({ ...current, managerId: event.target.value }))}>
              <option value="">Chưa gán</option>
              {availableManagerOptions.map((item) => <option key={item.id} value={item.id}>{item.fullName} - {item.email}</option>)}
            </select>
          </label>
          <label>
            Trạng thái
            <select value={branchForm.status} onChange={(event) => setBranchForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Tạm ngưng</option>
            </select>
          </label>
          {locationError ? <p className={`${styles.errorBox} ${styles.fullSpan}`} role="alert">{locationError}</p> : null}
          <div className={styles.formActions}>
            <button type="button" onClick={saveBranch} disabled={loading || locationLoading.provinces || locationLoading.wards}>{branchForm.id ? "Lưu chi nhánh" : "Tạo chi nhánh"}</button>
          </div>
        </div>
      </section> : null}

      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách chi nhánh</h2>
            <p>Xem trạng thái hoạt động, quản lý và kho gắn với mỗi chi nhánh.</p>
          </div><button type="button" onClick={() => { resetBranchForm(); setView("create"); }}>Tạo chi nhánh</button>
        </div>
        <div className={styles.compactToolbar}>
          <label className={styles.searchField}>
            Trạng thái chi nhánh
            <select className={styles.inlineSelect} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Tạm ngưng</option>
            </select>
          </label>
          <span className={styles.resultCount}>{filteredBranches.length} chi nhánh</span>
        </div>
        <Table
          loading={loading}
          rows={filteredBranches}
          columns={[
            { key: "name", label: "Chi nhánh" },
            { key: "address", label: "Địa chỉ" },
            { key: "manager", label: "Quản lý", render: (row) => getManagerDisplayName(row.manager) },
            { key: "status", label: "Trạng thái", render: (row) => BRANCH_STATUS_LABELS[row.status] || row.status },
            { key: "warehouses", label: "Kho", render: (row) => row.warehouses?.map((warehouse) => warehouse.name).join(", ") || "-" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => openEdit(row)} disabled={loading}>Sửa</button>
                  <button type="button" className={styles.secondaryRowAction} onClick={() => toggleBranchStatus(row)} disabled={loading}>{row.status === "ACTIVE" ? "Tạm ngưng" : "Mở lại"}</button>
                </div>
              ),
            },
          ]}
          emptyText="Không có chi nhánh phù hợp với trạng thái đã chọn."
        />
      </section> : null}
    </section>
  );
}

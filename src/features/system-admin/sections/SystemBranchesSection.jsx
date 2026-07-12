import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function SystemBranchesSection({ Table, branchForm, setBranchForm, managerOptions, submitBranch, loading, branches, startBranchEdit, toggleBranchStatus }) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý chi nhánh</h2>
            <p>Tạo, chỉnh sửa và đóng/mở chi nhánh trong hệ thống.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>Tên chi nhánh<input value={branchForm.name} onChange={(event) => setBranchForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label>Địa chỉ<input value={branchForm.address} onChange={(event) => setBranchForm((current) => ({ ...current, address: event.target.value }))} /></label>
          <label>Thành phố<input value={branchForm.city} onChange={(event) => setBranchForm((current) => ({ ...current, city: event.target.value }))} /></label>
          <label>Quận/Huyện<input value={branchForm.district} onChange={(event) => setBranchForm((current) => ({ ...current, district: event.target.value }))} /></label>
          <label>Điện thoại<input value={branchForm.phone} onChange={(event) => setBranchForm((current) => ({ ...current, phone: event.target.value }))} /></label>
          <label>Email<input value={branchForm.email} onChange={(event) => setBranchForm((current) => ({ ...current, email: event.target.value }))} /></label>
          <label>Giờ mở cửa<input value={branchForm.openingHours} onChange={(event) => setBranchForm((current) => ({ ...current, openingHours: event.target.value }))} /></label>
          <label>
            Quản lý
            <select value={branchForm.managerId} onChange={(event) => setBranchForm((current) => ({ ...current, managerId: event.target.value }))}>
              <option value="">Chưa gán</option>
              {managerOptions.map((item) => <option key={item.id} value={item.id}>{item.fullName} - {item.email}</option>)}
            </select>
          </label>
          <label>Thứ tự<input type="number" min="0" value={branchForm.sortOrder} onChange={(event) => setBranchForm((current) => ({ ...current, sortOrder: event.target.value }))} /></label>
          <label>
            Trạng thái
            <select value={branchForm.status} onChange={(event) => setBranchForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitBranch} disabled={loading}>{branchForm.id ? "Lưu chi nhánh" : "Tạo chi nhánh"}</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách chi nhánh</h2>
            <p>Xem trạng thái hoạt động, quản lý và kho gắn với mỗi chi nhánh.</p>
          </div>
        </div>
        <Table
          rows={branches}
          columns={[
            { key: "name", label: "Chi nhánh" },
            { key: "address", label: "Địa chỉ" },
            { key: "manager", label: "Quản lý", render: (row) => row.manager?.fullName || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "warehouses", label: "Kho", render: (row) => row.warehouses?.map((warehouse) => warehouse.name).join(", ") || "-" },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => startBranchEdit(row)} disabled={loading}>Sửa</button>
                  <button type="button" onClick={() => toggleBranchStatus(row)} disabled={loading}>{row.status === "ACTIVE" ? "Đóng" : "Mở"}</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có chi nhánh nào."
        />
      </section>
    </section>
  );
}

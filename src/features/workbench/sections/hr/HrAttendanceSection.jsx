import styles from "../../views/RoleWorkbenchPage.module.css";

export default function HrAttendanceSection({
  shiftForm,
  setShiftForm,
  branches,
  saveShiftConfig,
  loading,
  shiftEditId,
  setShiftEditId,
  shiftAssignment,
  setShiftAssignment,
  shifts,
  hrShiftStaffOptions,
  assignStaffToShift,
  Table,
  dateTime,
  startShiftEdit,
  closeShift,
  attendances,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý ca làm và lịch làm việc</h2>
            <p>HR tạo ca, cập nhật ca, gán nhân viên và theo dõi toàn bộ lịch làm việc giữa các chi nhánh.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Chi nhánh
            <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </select>
          </label>
          <label>
            Tên ca
            <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={saveShiftConfig} disabled={loading}>
              {shiftEditId ? "Lưu cập nhật ca" : "Tạo ca làm"}
            </button>
            {shiftEditId ? (
              <button
                type="button"
                onClick={() => {
                  setShiftEditId("");
                  setShiftForm((current) => ({
                    ...current,
                    name: branches.find((branch) => String(branch.id) === String(current.branchId))?.name
                      ? `${branches.find((branch) => String(branch.id) === String(current.branchId))?.name} - Ca mới`
                      : "",
                  }));
                }}
                disabled={loading}
              >
                Hủy chỉnh sửa
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Gán ca cho nhân viên</h2>
            <p>Phân ca cho nhân viên theo chi nhánh, hỗ trợ supervisor và các bộ phận vận hành tại cửa hàng.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Ca làm
            <select value={shiftAssignment.shiftId} onChange={(event) => setShiftAssignment((current) => ({ ...current, shiftId: event.target.value }))}>
              <option value="">Chọn ca</option>
              {shifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.name} - {shift.branch?.name || "-"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Nhân viên
            <select value={shiftAssignment.staffId} onChange={(event) => setShiftAssignment((current) => ({ ...current, staffId: event.target.value }))}>
              <option value="">Chọn nhân viên</option>
              {hrShiftStaffOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.fullName} - {item.role?.name}
                </option>
              ))}
            </select>
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={assignStaffToShift} disabled={loading}>
              Gán ca
            </button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch làm việc</h2>
            <p>Danh sách ca đã tạo, trạng thái vận hành và nhân sự đang được phân công.</p>
          </div>
        </div>
        <Table
          rows={shifts}
          columns={[
            { key: "name", label: "Ca làm" },
            { key: "branch", label: "Chi nhánh", render: (row) => row.branch?.name || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "startTime", label: "Bắt đầu", render: (row) => dateTime(row.startTime || row.createdAt) },
            {
              key: "staffs",
              label: "Nhân viên",
              render: (row) => row.staffs?.map((item) => item.staff?.fullName || item.user?.fullName || "-").join(", ") || "Chưa gán",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => startShiftEdit(row)} disabled={loading}>
                    Sửa ca
                  </button>
                  {row.status !== "CLOSED" ? (
                    <button type="button" onClick={() => closeShift(row.id)} disabled={loading}>
                      Đóng ca
                    </button>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có ca làm việc nào."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Chấm công</h2>
            <p>HR xem chấm công toàn hệ thống để đối soát lịch làm việc và trạng thái làm việc.</p>
          </div>
        </div>
        <Table
          rows={attendances}
          columns={[
            { key: "id", label: "Mã" },
            { key: "name", label: "Nhân viên", render: (row) => row.user?.fullName || "-" },
            { key: "date", label: "Ngày", render: (row) => dateTime(row.date) },
            { key: "checkIn", label: "Check-in", render: (row) => dateTime(row.checkIn) },
            { key: "status", label: "Trạng thái" },
          ]}
          emptyText="Chưa có dữ liệu chấm công."
        />
      </section>
    </section>
  );
}


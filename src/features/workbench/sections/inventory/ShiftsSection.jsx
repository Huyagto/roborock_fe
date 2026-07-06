import styles from "../../views/RoleWorkbenchPage.module.css";

export default function ShiftsSection({
  canUseSupervisorViews,
  shiftForm,
  setShiftForm,
  branches,
  createShift,
  loading,
  shiftAssignment,
  setShiftAssignment,
  shifts,
  supervisorShiftStaffOptions,
  assignStaffToShift,
  dateTime,
  money,
  closeShift,
}) {
  return (
    <section className={styles.stack}>
      {canUseSupervisorViews ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Phân ca nhân sự chi nhánh</h2>
              <p>Quản lý lịch làm việc, mở ca mới và gán nhân viên vào từng ca đang vận hành.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Chi nhánh
              <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tên ca
              <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={createShift} disabled={loading}>
                Mở ca
              </button>
            </div>
            <label>
              Chọn ca
              <select value={shiftAssignment.shiftId} onChange={(event) => setShiftAssignment((current) => ({ ...current, shiftId: event.target.value }))}>
                {shifts.map((shift) => (
                  <option key={shift.id} value={shift.id}>{shift.name} - {shift.branch?.name || "-"}</option>
                ))}
              </select>
            </label>
            <label>
              Nhân viên
              <select value={shiftAssignment.staffId} onChange={(event) => setShiftAssignment((current) => ({ ...current, staffId: event.target.value }))}>
                {supervisorShiftStaffOptions.map((staff) => (
                  <option key={staff.id} value={staff.id}>{staff.fullName} - {staff.role?.name || "-"}</option>
                ))}
              </select>
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={assignStaffToShift} disabled={loading}>
                Gán vào ca
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Mở ca mới</h2>
              <p>Mở ca làm việc cho POS tại chi nhánh được gắn.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Chi nhánh
              <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tên ca
              <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={createShift} disabled={loading}>
                Mã ca
              </button>
            </div>
          </div>
        </section>
      )}
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách ca</h2>
            <p>Các ca đang mở và đã đóng trong phạm vi của bạn.</p>
          </div>
        </div>
        <div className={styles.listCards}>
          {shifts.map((item) => (
            <article key={item.id} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>{item.name}</strong>
                <span>{item.status}</span>
              </div>
              <p>{item.branch.name}</p>
              <div className={styles.ticketMeta}>
                <span>Mo: {dateTime(item.startTime)}</span>
                <span>Doanh thu: {money(item.totalRevenue)}</span>
              </div>
              {item.shiftStaffs?.length ? (
                <div className={styles.ticketMeta}>
                  <span>Nhân sự: {item.shiftStaffs.map((staffRow) => staffRow.staff?.fullName).filter(Boolean).join(", ")}</span>
                </div>
              ) : null}
              {item.status === "OPEN" ? (
                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => closeShift(item.id)} disabled={loading}>
                    Đóng ca
                  </button>
                </div>
              ) : null}
            </article>
          ))}
          {!shifts.length && <div className={styles.emptyBox}>Chưa có ca làm việc.</div>}
        </div>
      </section>
    </section>
  );
}


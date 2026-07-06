import { useMemo, useState } from "react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function HrRecruitmentSection({
  candidateForm,
  setCandidateForm,
  candidateEditId = "",
  submitCandidate,
  loading,
  Table,
  candidates,
  roleOptions = [],
  startCandidateEdit,
  cancelCandidateEdit,
  deleteCandidate,
  canManageCandidates = false,
}) {
  const [selectedCandidateId, setSelectedCandidateId] = useState("");
  const selectedCandidate = useMemo(
    () => candidates.find((item) => String(item.id) === String(selectedCandidateId)) || null,
    [candidates, selectedCandidateId],
  );
  const isEditing = Boolean(candidateEditId);

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo hồ sơ ứng viên</h2>
            <p>HR tạo và theo dõi pipeline tuyển dụng ngay trên dashboard.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Họ tên
            <input value={candidateForm.fullName} onChange={(event) => setCandidateForm((current) => ({ ...current, fullName: event.target.value }))} />
          </label>
          <label>
            Email
            <input type="email" value={candidateForm.email} onChange={(event) => setCandidateForm((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label>
            Số điện thoại
            <input type="tel" value={candidateForm.phone} onChange={(event) => setCandidateForm((current) => ({ ...current, phone: event.target.value }))} />
          </label>
          <label>
            Vị trí / role
            <select value={candidateForm.position} onChange={(event) => setCandidateForm((current) => ({ ...current, position: event.target.value }))}>
              <option value="">Chọn role / vị trí</option>
              {roleOptions.map((role) => (
                <option key={role.id} value={role.name}>{role.name}</option>
              ))}
            </select>
          </label>
          <label className={styles.fullSpan}>
            Ghi chú
            <textarea value={candidateForm.notes} onChange={(event) => setCandidateForm((current) => ({ ...current, notes: event.target.value }))} />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitCandidate} disabled={loading}>
              Thêm ứng viên
            </button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách ứng viên</h2>
            <p>Theo dõi trạng thái tuyển dụng và vị trí ứng tuyển của từng ứng viên.</p>
          </div>
        </div>
        <Table
          columns={[
            { key: "id", label: "Mã" },
            { key: "fullName", label: "Họ tên" },
            { key: "email", label: "Email" },
            { key: "phone", label: "Số điện thoại" },
            { key: "position", label: "Vị trí" },
            { key: "status", label: "Trạng thái" },
          ]}
          rows={candidates}
          emptyText="Chưa có dữ liệu tuyển dụng."
        />
      </section>
    </section>
  );
}


import { useMemo, useState } from "react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function HrRecruitmentManagementSection({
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
            <h2>{isEditing ? "Cap nhat ho so ung vien" : "Tao ho so ung vien"}</h2>
            <p>HR tao, xem chi tiet va theo doi pipeline tuyen dung ngay tren workbench.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Ho ten
            <input value={candidateForm.fullName} onChange={(event) => setCandidateForm((current) => ({ ...current, fullName: event.target.value }))} />
          </label>
          <label>
            Email
            <input type="email" value={candidateForm.email} onChange={(event) => setCandidateForm((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label>
            So dien thoai
            <input type="tel" value={candidateForm.phone} onChange={(event) => setCandidateForm((current) => ({ ...current, phone: event.target.value }))} />
          </label>
          <label>
            Vi tri / role
            <select value={candidateForm.position} onChange={(event) => setCandidateForm((current) => ({ ...current, position: event.target.value }))}>
              <option value="">Chon role / vi tri</option>
              {roleOptions.map((role) => (
                <option key={role.id} value={role.name}>{role.name}</option>
              ))}
            </select>
          </label>
          <label className={styles.fullSpan}>
            Ghi chu
            <textarea value={candidateForm.notes} onChange={(event) => setCandidateForm((current) => ({ ...current, notes: event.target.value }))} />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitCandidate} disabled={loading}>
              {isEditing ? "Luu cap nhat" : "Them ung vien"}
            </button>
            {isEditing ? (
              <button type="button" className={styles.secondaryActionButton} onClick={cancelCandidateEdit} disabled={loading}>
                Huy chinh sua
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {selectedCandidate ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Chi tiet ung vien</h2>
              <p>Xem nhanh thong tin lien he, vi tri ung tuyen va trang thai hien tai.</p>
            </div>
            <div className={styles.inlineActions}>
              {canManageCandidates ? (
                <button type="button" onClick={() => startCandidateEdit(selectedCandidate)} disabled={loading}>
                  Sua ho so
                </button>
              ) : null}
              {canManageCandidates ? (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Xoa ho so ung vien ${selectedCandidate.fullName}?`)) {
                      deleteCandidate(selectedCandidate);
                      setSelectedCandidateId("");
                    }
                  }}
                  disabled={loading}
                >
                  Xoa ho so
                </button>
              ) : null}
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Ho ten
              <input value={selectedCandidate.fullName || ""} readOnly />
            </label>
            <label>
              Trang thai
              <input value={selectedCandidate.status || "PENDING"} readOnly />
            </label>
            <label>
              Email
              <input value={selectedCandidate.email || ""} readOnly />
            </label>
            <label>
              So dien thoai
              <input value={selectedCandidate.phone || ""} readOnly />
            </label>
            <label>
              Vi tri
              <input value={selectedCandidate.position || ""} readOnly />
            </label>
            <label className={styles.fullSpan}>
              Ghi chu
              <textarea value={selectedCandidate.notes || ""} rows={4} readOnly />
            </label>
          </div>
        </section>
      ) : null}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sach ung vien</h2>
            <p>Theo doi trang thai tuyen dung va mo nhanh chi tiet tung ho so.</p>
          </div>
        </div>
        <Table
          columns={[
            { key: "id", label: "Ma" },
            { key: "fullName", label: "Ho ten" },
            { key: "email", label: "Email" },
            { key: "phone", label: "So dien thoai" },
            { key: "position", label: "Vi tri" },
            { key: "status", label: "Trang thai" },
            {
              key: "actions",
              label: "Thao tac",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => setSelectedCandidateId(String(row.id))}>
                    Xem chi tiet
                  </button>
                  {canManageCandidates ? (
                    <button type="button" onClick={() => startCandidateEdit(row)} disabled={loading}>
                      Sua
                    </button>
                  ) : null}
                  {canManageCandidates ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xoa ho so ung vien ${row.fullName}?`)) {
                          deleteCandidate(row);
                          if (String(selectedCandidateId) === String(row.id)) {
                            setSelectedCandidateId("");
                          }
                        }
                      }}
                      disabled={loading}
                    >
                      Xoa
                    </button>
                  ) : null}
                </div>
              ),
            },
          ]}
          rows={candidates}
          emptyText="Chua co du lieu tuyen dung."
        />
      </section>
    </section>
  );
}

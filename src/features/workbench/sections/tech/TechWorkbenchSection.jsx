import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import TechReadOnlyViews from "./TechReadOnlyViews";
import { getTechFaultyStatusOptions, getTechStatusLabel } from "./techStatusLabels";
import { mediaFilesSchema } from "@/shared/validation/schemas";

function parseEvidenceEntries(rawValue) {
  return String(rawValue || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isVideoEvidence(value) {
  const normalized = String(value || "").toLowerCase();
  return normalized.startsWith("data:video/")
    || normalized.includes(".mp4")
    || normalized.includes(".mov")
    || normalized.includes(".webm")
    || normalized.includes(".mkv");
}

export default function TechWorkbenchSection({
  activeId,
  loading,
  setError,
  techFaultyRows,
  preloadTechDiagnostic,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  dateTime,
  Table,
  techForm,
  setTechForm,
  saveTechDiagnostic,
  escalateTechCase,
  parts,
  money,
  techHistoryRows,
}) {
  const [pendingEvidenceFiles, setPendingEvidenceFiles] = useState([]);
  function handleFaultyCaseChange(event) {
    const nextFaultyProductId = String(event.target.value || "");

    if (!nextFaultyProductId) {
      setTechForm((current) => ({
        ...current,
        diagnosticId: "",
        faultyProductId: "",
        issue: "",
        inspectionResult: "",
        evidenceUrls: "",
        inspectionFormCode: "",
        escalationNote: "",
      }));
      return;
    }

    const selectedFaultyCase = techFaultyRows.find((item) => String(item.id) === nextFaultyProductId);
    if (selectedFaultyCase) {
      preloadTechDiagnostic(selectedFaultyCase);
      return;
    }

    setTechForm((current) => ({
      ...current,
      faultyProductId: nextFaultyProductId,
    }));
  }

  useEffect(() => {
    if (!["diagnostics", "handover", "settings"].includes(activeId)) return;
    if (techForm.faultyProductId || !techFaultyRows.length) return;

    setTechForm((current) => ({
      ...current,
      faultyProductId: String(techFaultyRows[0].id),
      inspectionFormCode: current.inspectionFormCode || `KT-${techFaultyRows[0].id}`,
      issue: current.issue || techFaultyRows[0].reason || "",
      faultyStatus: techFaultyRows[0].status === "PENDING" ? "REPAIRING" : techFaultyRows[0].status,
    }));
  }, [activeId, setTechForm, techFaultyRows, techForm.faultyProductId]);

  async function handleEvidenceFilesChange(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const validation = mediaFilesSchema.safeParse(files);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Tệp minh chứng không hợp lệ."); event.target.value = ""; return; }

    setPendingEvidenceFiles((current) => [...current, ...files].slice(0, 10));

    event.target.value = "";
  }

  function removeEvidenceEntry(indexToRemove) {
    setTechForm((current) => ({
      ...current,
      evidenceUrls: parseEvidenceEntries(current.evidenceUrls)
        .filter((_, index) => index !== indexToRemove)
        .join("\n"),
    }));
  }

  async function handleSaveDiagnostic() {
    const saved = await saveTechDiagnostic(pendingEvidenceFiles);
    if (saved) setPendingEvidenceFiles([]);
  }

  if (activeId === "diagnostics") {
    const selectedFaultyCase = techFaultyRows.find((item) => String(item.id) === String(techForm.faultyProductId)) || techFaultyRows[0] || null;
    const evidenceEntries = parseEvidenceEntries(techForm.evidenceUrls);

    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Phiếu kiểm tra kỹ thuật</h2>
              <p>Cập nhật kết quả kiểm tra, phân loại lỗi, đính kèm minh chứng và đề xuất hướng xử lý.</p>
            </div>
          </div>
          {techFaultyRows.length ? (
            <div className={styles.formGrid}>
            <label>
              Case hàng lỗi
              <select value={techForm.faultyProductId} onChange={handleFaultyCaseChange}>
                <option value="">Chọn case lỗi</option>
                {techFaultyRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    #{item.id} - {item.product?.name || "-"} - {item.warehouse?.branch?.name || "-"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mã phiếu kiểm tra
              <input value={techForm.inspectionFormCode} onChange={(event) => setTechForm((current) => ({ ...current, inspectionFormCode: event.target.value }))} placeholder="KT-001" />
            </label>
            <label className={styles.fullSpan}>
              Mô tả lỗi / hiện tượng
              <textarea value={techForm.issue} onChange={(event) => setTechForm((current) => ({ ...current, issue: event.target.value }))} />
            </label>
            <label className={styles.fullSpan}>
              Kết quả kiểm tra kỹ thuật
              <textarea value={techForm.inspectionResult} onChange={(event) => setTechForm((current) => ({ ...current, inspectionResult: event.target.value }))} />
            </label>
            <label>
              Phân loại lỗi
              <select value={techForm.classification} onChange={(event) => setTechForm((current) => ({ ...current, classification: event.target.value }))}>
                <option value="USER_ERROR">Lỗi người dùng</option>
                <option value="TECHNICAL_ERROR">Lỗi kỹ thuật</option>
                <option value="MANUFACTURER_ERROR">Lỗi nhà sản xuất</option>
              </select>
            </label>
            <label>
              Đề xuất xử lý
              <select value={techForm.recommendation} onChange={(event) => setTechForm((current) => ({ ...current, recommendation: event.target.value }))}>
                <option value="REPAIR">Sửa</option>
                <option value="REPLACE">Đổi</option>
                <option value="SEND_VENDOR">Gửi NCC</option>
                <option value="WARRANTY_REJECTED">Từ chối bảo hành</option>
              </select>
            </label>
            <label>
              Trạng thái xử lý lỗi
              <select value={techForm.faultyStatus} onChange={(event) => setTechForm((current) => ({ ...current, faultyStatus: event.target.value }))}>
                {getTechFaultyStatusOptions(selectedFaultyCase?.status).map((status) => (
                  <option key={status} value={status}>{getTechStatusLabel(status)}</option>
                ))}
              </select>
            </label>
            <label>
              Trạng thái phiếu KT
              <select value={techForm.status} onChange={(event) => setTechForm((current) => ({ ...current, status: event.target.value }))}>
                <option value="DRAFT">{getTechStatusLabel("DRAFT")}</option>
                <option value="IN_PROGRESS">{getTechStatusLabel("IN_PROGRESS")}</option>
                <option value="COMPLETED">{getTechStatusLabel("COMPLETED")}</option>
                <option value="ESCALATED">{getTechStatusLabel("ESCALATED")}</option>
              </select>
            </label>
            <label className={styles.fullSpan}>
              Hình ảnh / video minh chứng
              <div className={styles.mediaUploadStack}>
                <input
                  className={styles.fileInput}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleEvidenceFilesChange}
                />
                <p className={styles.fieldHint}>
                  Tối đa 10 ảnh hoặc video. Tệp được tải lên sau khi lưu phiếu kỹ thuật.
                </p>
                {pendingEvidenceFiles.length ? (
                  <div className={styles.emptyBox}>
                    <strong>{pendingEvidenceFiles.length} tệp chờ tải lên:</strong>{" "}
                    {pendingEvidenceFiles.map((file) => file.name).join(", ")}
                  </div>
                ) : null}
                {evidenceEntries.length ? (
                  <div className={styles.evidenceGrid}>
                    {evidenceEntries.map((entry, index) => (
                      <article key={`${entry.slice(0, 24)}-${index}`} className={styles.evidenceCard}>
                        <div className={styles.evidencePreview}>
                          {isVideoEvidence(entry) ? <video src={entry} controls preload="metadata" /> : <Image src={entry} alt={`Minh chứng ${index + 1}`} fill unoptimized sizes="240px" />}
                        </div>
                        <div className={styles.evidenceMeta}>
                          <strong>Minh chứng {index + 1}</strong>
                          <button type="button" onClick={() => removeEvidenceEntry(index)}>Xóa</button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyBox}>Chưa có ảnh hoặc video minh chứng nào.</div>
                )}
              </div>
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={handleSaveDiagnostic} disabled={loading}>Lưu phiếu kỹ thuật</button>
            </div>
            </div>
          ) : (
            <div className={styles.emptyBox}>
              Hiện chưa có case hàng lỗi nào trong phạm vi chi nhánh để chẩn đoán. Hãy tạo phiếu lỗi ở mục sửa chữa hoặc tiếp nhận một case bảo hành trước.
            </div>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Case đang chọn</h2>
              <p>Tổng hợp nhanh sản phẩm lỗi, kho lỗi và biên bản mới nhất.</p>
            </div>
          </div>
          {selectedFaultyCase ? (
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Sản phẩm</span>
                <strong>{selectedFaultyCase.product?.name || "-"}</strong>
                <p>{selectedFaultyCase.product?.sku || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Kho lỗi</span>
                <strong>{selectedFaultyCase.warehouse?.name || "-"}</strong>
                <p>{selectedFaultyCase.warehouse?.branch?.name || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Biên bản gần nhất</span>
                <strong>{selectedFaultyCase.latestDiagnostic?.inspectionFormCode || "-"}</strong>
                <p>{dateTime(selectedFaultyCase.latestDiagnostic?.createdAt || selectedFaultyCase.createdAt)}</p>
              </div>
            </div>
          ) : (
            <div className={styles.emptyBox}>Chọn một case để bắt đầu kiểm tra kỹ thuật.</div>
          )}
        </section>
      </section>
    );
  }

  if (activeId === "handover") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Chuyển quản lý chi nhánh xử lý</h2>
              <p>Chuyển case có ngoại lệ cho quản lý chi nhánh. Quản lý và OPS chịu trách nhiệm trình cấp cao hơn khi cần.</p>
            </div>
          </div>
          {techFaultyRows.length ? (
            <div className={styles.formGrid}>
            <label>
              Case lỗi
              <select value={techForm.faultyProductId} onChange={handleFaultyCaseChange}>
                <option value="">Chọn case lỗi</option>
                {techFaultyRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    #{item.id} - {item.product?.name || "-"}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.fullSpan}>
              Lý do cần quản lý xử lý
              <textarea value={techForm.escalationNote} onChange={(event) => setTechForm((current) => ({ ...current, escalationNote: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={escalateTechCase} disabled={loading}>Chuyển quản lý chi nhánh</button>
            </div>
            </div>
          ) : (
            <div className={styles.emptyBox}>
              Hiện chưa có case hàng lỗi nào để bàn giao hoặc escalation. Khi có phiếu lỗi trong chi nhánh, danh sách case sẽ xuất hiện ở đây.
            </div>
          )}
        </section>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tóm tắt đề xuất xử lý</h2>
              <p>Đối chiếu kết quả kỹ thuật trước khi chuyển case cho quản lý.</p>
            </div>
          </div>
          <Table
            rows={techFaultyRows}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
              { key: "warehouse", label: "Kho lỗi", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "status", label: "Trạng thái", render: (row) => getTechStatusLabel(row.status) },
              { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.latestDiagnostic?.classification) },
              { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.latestDiagnostic?.recommendation) },
            ]}
            emptyText="Chưa có case handover nào."
          />
        </section>
      </section>
    );
  }

  return <TechReadOnlyViews activeId={activeId} dateTime={dateTime} getTechClassificationLabel={getTechClassificationLabel} getTechRecommendationLabel={getTechRecommendationLabel} money={money} parts={parts} Table={Table} techHistoryRows={techHistoryRows} />;

}

import { useEffect } from "react";
import Image from "next/image";
import styles from "../../views/RoleWorkbenchPage.module.css";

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
  techWarrantyTickets,
  setSelectedTechTicketId,
  acceptTechTicket,
  techFaultyRows,
  preloadTechDiagnostic,
  updateFaultyStatus,
  selectedTechTicket,
  getTicketTypeLabel,
  getCustomerLabel,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  dateTime,
  Table,
  techForm,
  setTechForm,
  saveTechDiagnostic,
  escalateTechCase,
  appointments,
  parts,
  money,
  techHistoryRows,
  techFaultyReportRows,
}) {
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
    }));
  }, [activeId, setTechForm, techFaultyRows, techForm.faultyProductId]);

  async function handleEvidenceFilesChange(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const encodedFiles = await Promise.all(files.map((file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error(`Không thể đọc tệp ${file.name}.`));
      reader.readAsDataURL(file);
    })));

    setTechForm((current) => ({
      ...current,
      evidenceUrls: [...parseEvidenceEntries(current.evidenceUrls), ...encodedFiles.filter(Boolean)].join("\n"),
    }));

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

  if (activeId === "warranty" || activeId === "repairs") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Danh sách yêu cầu bảo hành</h2>
              <p>Tiếp nhận case bảo hành đã được service đẩy sang kỹ thuật và cập nhật tiến độ xử lý.</p>
            </div>
          </div>
          <Table
            rows={techWarrantyTickets}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
              { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
              { key: "subject", label: "Mô tả" },
              { key: "status", label: "Trạng thái" },
              { key: "assignedTech", label: "Tech", render: (row) => row.assignedTech?.fullName || "-" },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
              {
                key: "actions",
                label: "Thao tác",
                render: (row) => (
                  <div className={styles.inlineActions}>
                    <button type="button" onClick={() => setSelectedTechTicketId(String(row.id))}>
                      Xem chi tiết
                    </button>
                    <button type="button" onClick={() => acceptTechTicket(row)} disabled={loading || row.status === "TECH_REVIEWING"}>
                      Tiếp nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const linkedFaulty = techFaultyRows.find((item) => (
                          String(item.id) === String(row.faultyProductId || row.faultyProduct?.id || "")
                          || String(item.product?.id || "") === String(row.product?.id || "")
                        ));
                        if (linkedFaulty) preloadTechDiagnostic(linkedFaulty);
                      }}
                    >
                      Kiểm tra
                    </button>
                  </div>
                ),
              },
            ]}
            emptyText="Chưa có yêu cầu bảo hành nào cần kỹ thuật xử lý."
          />
        </section>

        {selectedTechTicket ? (
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Chi tiết yêu cầu bảo hành #{selectedTechTicket.id}</h2>
                <p>Xem đầy đủ nội dung service chuyển sang trước khi kỹ thuật tiếp nhận hoặc kiểm tra.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Khách hàng
                <input value={getCustomerLabel(selectedTechTicket.customer)} readOnly />
              </label>
              <label>
                Đơn liên quan
                <input value={selectedTechTicket.order?.id ? `#${selectedTechTicket.order.id}` : "-"} readOnly />
              </label>
              <label>
                Sản phẩm
                <input value={selectedTechTicket.product?.name || "-"} readOnly />
              </label>
              <label>
                Trạng thái
                <input value={selectedTechTicket.status || "-"} readOnly />
              </label>
              <label className={styles.fullSpan}>
                Tiêu đề
                <input value={selectedTechTicket.subject || "-"} readOnly />
              </label>
              <label className={styles.fullSpan}>
                Nội dung service chuyển sang
                <textarea value={selectedTechTicket.message || selectedTechTicket.resolution || ""} readOnly />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={() => acceptTechTicket(selectedTechTicket)} disabled={loading || selectedTechTicket.status === "TECH_REVIEWING"}>
                  Đồng ý tiếp nhận
                </button>
              </div>
            </div>
          </section>
        ) : null}

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Danh sách sản phẩm lỗi</h2>
              <p>Quản lý kho hàng lỗi, cập nhật trạng thái và mở nhanh phiếu kiểm tra kỹ thuật.</p>
            </div>
          </div>
          <div className={styles.listCards}>
            {techFaultyRows.map((item) => (
              <article key={item.id} className={styles.ticketCard}>
                <div className={styles.ticketTop}>
                  <strong>{item.product?.name || "-"}</strong>
                  <span>{item.status}</span>
                </div>
                <p>{item.reason}</p>
                <div className={styles.ticketMeta}>
                  <span>{item.warehouse?.branch?.name || "-"}</span>
                  <span>SL: {item.quantity}</span>
                  <span>{dateTime(item.createdAt)}</span>
                </div>
                <div className={styles.ticketMeta}>
                  <span>{getTechClassificationLabel(item.latestDiagnostic?.classification)}</span>
                  <span>{getTechRecommendationLabel(item.latestDiagnostic?.recommendation)}</span>
                </div>
                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => preloadTechDiagnostic(item)}>Lập phiếu KT</button>
                  {["REPAIRING", "WARRANTY", "DISPOSAL", "RESOLVED"].map((status) => (
                    <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                      {status}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            {!techFaultyRows.length ? <div className={styles.emptyBox}>Chưa có sản phẩm lỗi nào trong phạm vi chi nhánh.</div> : null}
          </div>
        </section>
      </section>
    );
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
                <option value="REPAIRING">REPAIRING</option>
                <option value="WARRANTY">WARRANTY</option>
                <option value="DISPOSAL">DISPOSAL</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </label>
            <label>
              Trạng thái phiếu KT
              <select value={techForm.status} onChange={(event) => setTechForm((current) => ({ ...current, status: event.target.value }))}>
                <option value="DRAFT">DRAFT</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ESCALATED">ESCALATED</option>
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
                  Chọn ảnh hoặc video minh chứng trực tiếp. Backend verification needed nếu cần chuẩn hóa luồng upload file riêng.
                </p>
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
              <button type="button" onClick={saveTechDiagnostic} disabled={loading}>Lưu phiếu kỹ thuật</button>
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

  if (activeId === "settings" || activeId === "handover") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Escalation xử lý hàng lỗi</h2>
              <p>Gửi yêu cầu xử lý hàng lỗi lên supervisor, operations manager hoặc BOD khi cần phê duyệt thêm.</p>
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
            <label>
              Gửi lên
              <select value={techForm.escalationTarget} onChange={(event) => setTechForm((current) => ({ ...current, escalationTarget: event.target.value }))}>
                <option value="STORE_SUPERVISOR">STORE_SUPERVISOR</option>
                <option value="OPERATIONS_MANAGER">OPERATIONS_MANAGER</option>
                <option value="BOD">BOD</option>
              </select>
            </label>
            <label className={styles.fullSpan}>
              Ghi chú escalation
              <textarea value={techForm.escalationNote} onChange={(event) => setTechForm((current) => ({ ...current, escalationNote: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={escalateTechCase} disabled={loading}>Gửi yêu cầu xử lý</button>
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
              <h2>Handover / đề xuất xử lý</h2>
              <p>Theo dõi đề xuất sửa, đổi, gửi NCC hoặc từ chối bảo hành theo từng case.</p>
            </div>
          </div>
          <Table
            rows={techFaultyRows}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
              { key: "warehouse", label: "Kho lỗi", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "status", label: "Trạng thái" },
              { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.latestDiagnostic?.classification) },
              { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.latestDiagnostic?.recommendation) },
            ]}
            emptyText="Chưa có case handover nào."
          />
        </section>
      </section>
    );
  }

  if (activeId === "appointments") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch hẹn kỹ thuật</h2>
              <p>Theo dõi lịch hẹn khách hàng liên quan đến bảo hành và kiểm tra thiết bị.</p>
            </div>
          </div>
          <Table
            rows={appointments}
            columns={[
              { key: "id", label: "Mã", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
              { key: "serviceType", label: "Dịch vụ" },
              { key: "scheduleAt", label: "Lịch hẹn", render: (row) => dateTime(row.scheduleAt) },
              { key: "status", label: "Trạng thái" },
              { key: "notes", label: "Ghi chú" },
            ]}
            emptyText="Chưa có lịch hẹn kỹ thuật nào."
          />
        </section>
      </section>
    );
  }

  if (activeId === "parts") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Kho linh kiện kỹ thuật</h2>
              <p>Theo dõi linh kiện phục vụ sửa chữa để đối chiếu với đề xuất xử lý.</p>
            </div>
          </div>
          <Table
            rows={parts}
            columns={[
              { key: "sku", label: "SKU" },
              { key: "name", label: "Linh kiện" },
              { key: "quantity", label: "Tồn" },
              { key: "price", label: "Giá", render: (row) => money(row.price) },
              { key: "status", label: "Trạng thái" },
            ]}
            emptyText="Chưa có dữ liệu linh kiện."
          />
        </section>
      </section>
    );
  }

  if (activeId === "quality") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch sử xử lý bảo hành</h2>
              <p>Xem lại các phiếu kiểm tra và kết quả xử lý gần đây của kỹ thuật.</p>
            </div>
          </div>
          <Table
            rows={techHistoryRows}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "productName", label: "Sản phẩm" },
              { key: "sku", label: "SKU" },
              { key: "branchName", label: "Chi nhánh" },
              { key: "faultyStatus", label: "Trạng thái" },
              { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.classification) },
              { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.recommendation) },
              { key: "inspectionFormCode", label: "Phiếu KT" },
              { key: "inspectedAt", label: "Cập nhật", render: (row) => dateTime(row.inspectedAt) },
            ]}
            emptyText="Chưa có lịch sử xử lý bảo hành."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Báo cáo số lượng lỗi theo sản phẩm</h2>
              <p>Tổng hợp nhanh số case lỗi, trạng thái xử lý và phân loại lỗi theo từng SKU.</p>
            </div>
          </div>
          <Table
            rows={techFaultyReportRows}
            columns={[
              { key: "productName", label: "Sản phẩm" },
              { key: "sku", label: "SKU" },
              { key: "totalCases", label: "Tổng lỗi" },
              { key: "pendingCases", label: "Đang mở" },
              { key: "resolvedCases", label: "Đã xử lý" },
              { key: "userErrorCount", label: "Lỗi người dùng" },
              { key: "technicalErrorCount", label: "Lỗi kỹ thuật" },
              { key: "manufacturerErrorCount", label: "Lỗi NSX" },
            ]}
            emptyText="Chưa có dữ liệu báo cáo lỗi theo sản phẩm."
          />
        </section>
      </section>
    );
  }

  return null;
}

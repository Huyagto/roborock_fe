import { useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import styles from "../../styles/WorkflowCaseDetail.module.css";

const rejectionReasons = [
  ["OUT_OF_WARRANTY", "Hết thời hạn bảo hành"], ["INVALID_PURCHASE_PROOF", "Chứng từ mua hàng không hợp lệ"],
  ["SEAL_DAMAGED", "Tem bảo hành bị mất hoặc rách"], ["UNAUTHORIZED_REPAIR", "Đã sửa chữa ngoài hệ thống"],
  ["NORMAL_WEAR", "Hao mòn tự nhiên"], ["CUSTOMER_DAMAGE", "Hư hỏng do người dùng"],
  ["SERIAL_INVALID", "Mã thiết bị không hợp lệ"], ["EXTERNAL_CAUSE", "Tác động bên ngoài hoặc bất khả kháng"],
  ["MISUSE_OR_ENVIRONMENT", "Sử dụng sai hướng dẫn hoặc môi trường"], ["NON_VN_MARKET", "Không thuộc thị trường Việt Nam"],
  ["UNAUTHORIZED_ACCESSORY", "Phụ kiện hoặc phần mềm không chính hãng"], ["NO_FAULT_FOUND", "Không phát hiện lỗi"],
];

const warrantyFaults = ["Không lên nguồn", "Không sạc được", "Pin tụt nhanh", "Không hút hoặc lực hút yếu", "Motor không hoạt động", "Không quay về dock", "Dock không hoạt động", "Lỗi cảm biến", "Lỗi bánh xe", "Lỗi chổi chính", "Lỗi chổi cạnh", "Không kết nối Wi-Fi/ứng dụng", "Báo mã lỗi", "Tiếng động bất thường", "Rò rỉ nước", "Hư hỏng ngoại quan", "Lỗi bo mạch hoặc linh kiện điện", "Lỗi khác"];
const inspectionChecks = ["Ngoại quan", "Nguồn điện", "Pin", "Khả năng sạc", "Motor", "Khả năng hút", "Cảm biến", "Khả năng quay về dock", "Kết nối ứng dụng", "Dock", "Mã lỗi"];

const faultsByInspectionCheck = {
  "Ngoại quan": ["Hư hỏng ngoại quan", "Rò rỉ nước", "Lỗi bánh xe", "Lỗi chổi chính", "Lỗi chổi cạnh", "Tiếng động bất thường", "Lỗi khác"],
  "Nguồn điện": ["Không lên nguồn", "Lỗi bo mạch hoặc linh kiện điện", "Tiếng động bất thường", "Lỗi khác"],
  "Pin": ["Pin tụt nhanh", "Không lên nguồn", "Không sạc được", "Lỗi khác"],
  "Khả năng sạc": ["Không sạc được", "Pin tụt nhanh", "Dock không hoạt động", "Lỗi khác"],
  "Motor": ["Motor không hoạt động", "Tiếng động bất thường", "Không hút hoặc lực hút yếu", "Lỗi khác"],
  "Khả năng hút": ["Không hút hoặc lực hút yếu", "Motor không hoạt động", "Lỗi chổi chính", "Lỗi chổi cạnh", "Lỗi khác"],
  "Cảm biến": ["Lỗi cảm biến", "Không quay về dock", "Báo mã lỗi", "Lỗi khác"],
  "Khả năng quay về dock": ["Không quay về dock", "Dock không hoạt động", "Lỗi cảm biến", "Không kết nối Wi-Fi/ứng dụng", "Lỗi khác"],
  "Kết nối ứng dụng": ["Không kết nối Wi-Fi/ứng dụng", "Báo mã lỗi", "Lỗi khác"],
  "Dock": ["Dock không hoạt động", "Không sạc được", "Không quay về dock", "Lỗi khác"],
  "Mã lỗi": ["Báo mã lỗi", "Lỗi bo mạch hoặc linh kiện điện", "Lỗi cảm biến", "Lỗi khác"],
};

const warrantyCauses = [
  ["MANUFACTURER_DEFECT", "Lỗi kỹ thuật từ nhà sản xuất", "eligible"],
  ["SHIPPING_DAMAGE", "Hư hỏng phát sinh trong quá trình vận chuyển", "eligible"],
  ["OUT_OF_WARRANTY", "Đã hết thời hạn bảo hành", "expired"],
  ["INVALID_PURCHASE_PROOF", "Không có chứng từ mua hàng hợp lệ", "rejected"],
  ["SEAL_DAMAGED", "Mất/rách tem hoặc có dấu hiệu tháo máy", "rejected"],
  ["UNAUTHORIZED_REPAIR", "Đã tự sửa hoặc sửa tại nơi không được ủy quyền", "rejected"],
  ["NORMAL_WEAR", "Hao mòn tự nhiên", "rejected"],
  ["CUSTOMER_DAMAGE", "Khách làm rơi, vỡ, trầy xước hoặc vào nước", "rejected"],
  ["SERIAL_INVALID", "Số sê-ri bị mất, sửa đổi hoặc không khớp", "rejected"],
  ["ANIMAL_OR_INSECT", "Động vật hoặc côn trùng xâm nhập", "rejected"],
  ["FORCE_MAJEURE", "Thiên tai, sét, cháy hoặc sự cố bất khả kháng", "rejected"],
  ["MISUSE_OR_ENVIRONMENT", "Dùng sai hướng dẫn hoặc trong môi trường không phù hợp", "rejected"],
  ["NON_VN_MARKET", "Sản phẩm không dành cho thị trường Việt Nam", "rejected"],
  ["UNAUTHORIZED_ACCESSORY", "Dùng phụ kiện, phần mềm hoặc thiết bị không chính hãng", "rejected"],
  ["NO_FAULT_FOUND", "Không phát hiện lỗi", "none"],
];

const formatWarrantyDate = (value) => value ? new Intl.DateTimeFormat("vi-VN").format(new Date(value)) : "chưa xác định";

function getWarrantyCoverage(row) {
  if (row.warrantyStatus === "ACTIVE") return { label: "Còn bảo hành", detail: `Đến ${formatWarrantyDate(row.warrantyEndDate)}`, tone: "active" };
  if (row.warrantyStatus === "EXPIRED") return { label: "Đã hết bảo hành", detail: `Hết hạn ${formatWarrantyDate(row.warrantyEndDate)}`, tone: "expired" };
  return { label: "Chưa xác định hạn bảo hành", detail: "Không thể chọn kết luận đổi máy hoặc sửa ngoài", tone: "unknown" };
}

function WarrantyWorkflowForm({ row, can, roleName, busy, execute }) {
  const [receivedCondition, setReceivedCondition] = useState("");
  const [productConfirmed, setProductConfirmed] = useState(false);
  const [checks, setChecks] = useState([]);
  const [faults, setFaults] = useState([]);
  const [faultChoice, setFaultChoice] = useState("");
  const [causeCode, setCauseCode] = useState("");
  const [result, setResult] = useState("");
  const [inspectionNote, setInspectionNote] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const normalizedRole = String(roleName || "").trim().toUpperCase();
  const isTechnicalStaff = normalizedRole === "TECHNICAL_STAFF";
  const canReceiveProduct = can("warranty.receive") || (isTechnicalStaff && can("warranty.inspect"));
  const hasReceiptEvidence = (row.evidence || []).some((item) => item.type === "RECEIPT_PHOTO");
  const coverage = getWarrantyCoverage(row);
  const canSelectInWarranty = row.warrantyStatus === "ACTIVE";
  const canSelectOutOfWarranty = row.warrantyStatus === "EXPIRED";
  const isReceiving = ["WAITING_FOR_PRODUCT", "APPROVED_FOR_RECEIPT", "SERIAL_MISMATCH"].includes(row.status) && canReceiveProduct;
  const isInspecting = ["TECH_INSPECTING", "INSPECTING"].includes(row.status) && can("warranty.inspect");
  const isSupervisorApproval = normalizedRole === "STORE_SUPERVISOR" && row.status === "WAITING_REPLACEMENT_APPROVAL" && can("warranty.replacement_approve");
  const availableFaults = warrantyFaults.filter((fault) => checks.some((check) => faultsByInspectionCheck[check]?.includes(fault)));
  const selectableFaults = availableFaults.filter((fault) => !faults.includes(fault));
  const causeType = warrantyCauses.find(([code]) => code === causeCode)?.[2];
  function toggleInspectionCheck(value) {
    setChecks((current) => {
      const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
      const nextFaults = new Set(next.flatMap((check) => faultsByInspectionCheck[check] || []));
      setFaults((currentFaults) => currentFaults.filter((fault) => nextFaults.has(fault)));
      setFaultChoice("");
      return next;
    });
  }

  function addFault(value) {
    setFaultChoice("");
    if (value) setFaults((current) => current.includes(value) ? current : [...current, value]);
  }

  return <section className={isReceiving ? styles.receivingWorkflow : isInspecting ? styles.inspectionWorkflow : isSupervisorApproval ? styles.approvalWorkflow : undefined}>
    <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>{isReceiving ? "Tiếp nhận" : isSupervisorApproval ? "Phê duyệt" : "Nghiệp vụ kỹ thuật"}</span><h4>{isReceiving ? "Đối chiếu và xác nhận sản phẩm" : isSupervisorApproval ? "Duyệt đề xuất đổi máy bảo hành" : "Quy trình kiểm tra bảo hành"}</h4></div></div>
    <div className={styles.meta}><span className={`${styles.warrantyCoverage} ${styles[`warrantyCoverage${coverage.tone}`]}`}><strong>{coverage.label}</strong><small>{coverage.detail}</small></span><span>Đơn hàng nguồn: <strong>{row.sourceOrder?.code || (row.orderId ? `#${row.orderId}` : `POS-${row.posOrderId}`)}</strong></span></div>
    {isReceiving ? <>
      <div className={styles.receivingProduct}>
        <div className={styles.receivingProductHeader}>
          <span>Thiết bị cần đối chiếu</span>
          <strong className={hasReceiptEvidence ? styles.readyBadge : styles.pendingBadge}>{hasReceiptEvidence ? "Đã có ảnh tiếp nhận" : "Chưa có ảnh tiếp nhận"}</strong>
        </div>
        <strong>{row.product?.name || `Sản phẩm #${row.productId}`}</strong>
        <div className={styles.receivingFacts}>
          <span>SKU<strong>{row.product?.sku || "Chưa có"}</strong></span>
          <span>Số lượng<strong>{row.requestedQuantity}</strong></span>
          <span>Mã thiết bị<strong>{row.serialNumber || "Chưa xác định"}</strong></span>
        </div>
      </div>
      <div className={styles.receivingForm}>
        <label>Tình trạng sản phẩm khi nhận<textarea value={receivedCondition} onChange={(event) => setReceivedCondition(event.target.value)} placeholder="Mô tả ngoại quan, dấu hiệu lỗi hoặc tình trạng đóng gói" /></label>
        <label className={styles.confirmation}><input type="checkbox" checked={productConfirmed} onChange={(event) => setProductConfirmed(event.target.checked)} /> <span>Đã đối chiếu đúng sản phẩm và mã thiết bị với phiếu bảo hành</span></label>
        <div className={styles.receivingRequirements} aria-label="Điều kiện tiếp nhận">
          <span className={hasReceiptEvidence ? styles.requirementReady : styles.requirementPending}>Ảnh chứng từ</span>
          <span className={productConfirmed ? styles.requirementReady : styles.requirementPending}>Đối chiếu thiết bị</span>
          <span className={receivedCondition.trim().length >= 3 ? styles.requirementReady : styles.requirementPending}>Tình trạng khi nhận</span>
        </div>
        {!hasReceiptEvidence ? <p className={styles.error}>Hãy lưu ít nhất một ảnh chứng từ ở khung bên phải trước khi xác nhận.</p> : null}
        <div className={`${styles.actions} ${styles.receivingActions}`}><button type="button" disabled={busy || !hasReceiptEvidence || !productConfirmed || !row.serialNumber || receivedCondition.trim().length < 3} onClick={() => execute(() => workflowApi.receiveWarrantyProduct(row.id, { deviceCode: row.serialNumber, productConfirmed, receivedCondition, receivedAccessories: [] }))}>Hoàn tất tiếp nhận sản phẩm</button></div>
      </div>
    </> : null}
    {["PRODUCT_RECEIVED", "TECH_RECHECK_REQUIRED"].includes(row.status) && can("warranty.inspect") ? <div className={styles.actions}><button type="button" disabled={busy} onClick={() => execute(() => workflowApi.startWarrantyInspection(row.id))}>{row.status === "TECH_RECHECK_REQUIRED" ? "Kiểm tra lại theo yêu cầu" : "Bắt đầu kiểm tra"}</button></div> : null}
    {row.status === "SERIAL_MISMATCH" ? <p className={styles.error}>Mã thiết bị thực nhận không khớp. Không thể tiếp tục kiểm tra cho đến khi hồ sơ được xác minh lại.</p> : null}
    {["TECH_INSPECTING", "INSPECTING"].includes(row.status) && !hasReceiptEvidence ? <p className={styles.error}>Phiếu này chưa lưu ảnh tiếp nhận. Hãy tải ảnh ở phần chứng từ bên dưới trước khi ghi kết luận kiểm tra.</p> : null}
    {["TECH_INSPECTING", "INSPECTING"].includes(row.status) && can("warranty.inspect") ? <>
      <fieldset className={styles.checklist}><legend>Danh sách kiểm tra</legend>{inspectionChecks.map((item) => <label key={item} className={styles.checkOption}><input type="checkbox" checked={checks.includes(item)} onChange={() => toggleInspectionCheck(item)} /><span>{item}</span></label>)}</fieldset>
      <div className={styles.faultSelector}>
        <label>Lỗi phát hiện<select value={faultChoice} disabled={!checks.length || !selectableFaults.length} onChange={(event) => addFault(event.target.value)}><option value="">{!checks.length ? "Chọn hạng mục kiểm tra trước" : selectableFaults.length ? "Chọn lỗi phù hợp với hạng mục đã kiểm tra" : "Đã chọn hết lỗi phù hợp"}</option>{selectableFaults.map((fault) => <option key={fault} value={fault}>{fault}</option>)}</select></label>
        {faults.length ? <div className={styles.selectedFaults} aria-label="Lỗi đã chọn">{faults.map((fault) => <span key={fault} className={styles.selectedFault}><span>{fault}</span><button type="button" onClick={() => setFaults((current) => current.filter((item) => item !== fault))} aria-label={`Bỏ lỗi ${fault}`}>×</button></span>)}</div> : <p className={styles.emptySelection}>{checks.length ? "Chưa chọn lỗi phát hiện." : "Danh sách lỗi sẽ hiện theo các hạng mục kiểm tra đã chọn."}</p>}
      </div>
      <label>Nguyên nhân hư hỏng theo chính sách<select value={causeCode} onChange={(event) => { setCauseCode(event.target.value); setResult(""); }}><option value="">Chọn nguyên nhân đã xác minh</option>{warrantyCauses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <p className={styles.decisionContext}>Chỉ lỗi kỹ thuật từ nhà sản xuất hoặc hư hỏng do vận chuyển mới được chọn kết luận đủ bảo hành. Lỗi do khách hàng, hao mòn, tự sửa, vào nước, côn trùng hoặc sử dụng sai phải từ chối.</p>
      <label>Kết luận<select value={result} onChange={(event) => setResult(event.target.value)}><option value="">Chọn kết luận</option>{causeType === "none" ? <option value="NO_FAULT_FOUND">Không phát hiện lỗi</option> : null}{canSelectInWarranty && causeType === "eligible" ? <option value="WARRANTY_ELIGIBLE">Đủ điều kiện bảo hành</option> : null}{causeType === "rejected" ? <option value="WARRANTY_REJECTED">Từ chối bảo hành</option> : null}{canSelectOutOfWarranty && causeType === "expired" ? <><option value="OUT_OF_WARRANTY_PAID_REPAIR">Hết bảo hành, đề xuất sửa có phí bên ngoài</option><option value="OUT_OF_WARRANTY_SUPPLIER_RETURN">Hết bảo hành, đề xuất gửi NCC</option></> : null}</select></label>
      <label>Ghi chú kiểm tra<textarea value={inspectionNote} onChange={(event) => setInspectionNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !hasReceiptEvidence || !causeCode || !result || !checks.length || inspectionNote.trim().length < 3 || (result !== "NO_FAULT_FOUND" && !faults.length)} onClick={() => execute(() => workflowApi.submitWarrantyInspection(row.id, { inspectionChecklist: checks, selectedFaultCodes: faults, causeCode, result, inspectionNote }))}>Ghi kết luận</button></div>
    </> : null}
    {isSupervisorApproval ? <div className={styles.approvalDecision}>
      <div className={styles.approvalDecisionHeader}>
        <div><strong>Quyết định của Giám sát chi nhánh</strong><p>Kiểm tra kết luận, lỗi phát hiện và ghi chú của Technical trước khi thao tác.</p></div>
        <span>{row.assignedTech?.fullName || "Technical phụ trách"}</span>
      </div>
      <label>Ghi chú quyết định<textarea value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} placeholder="Nêu căn cứ duyệt hoặc nội dung Technical cần kiểm tra lại" /></label>
      <div className={`${styles.actions} ${styles.approvalActions}`}>
        <button type="button" className={styles.rejectDecisionButton} disabled={busy || decisionNote.trim().length < 3} onClick={() => execute(() => workflowApi.approveWarrantyReplacement(row.id, { approved: false, note: decisionNote }), "Đã trả yêu cầu về Technical để kiểm tra lại.")}>Yêu cầu kiểm tra lại</button>
        <button type="button" disabled={busy || decisionNote.trim().length < 3} onClick={() => execute(() => workflowApi.approveWarrantyReplacement(row.id, { approved: true, note: decisionNote }), "Đã phê duyệt đổi sản phẩm bảo hành và chuyển yêu cầu đến kho.")}>Duyệt đổi máy</button>
      </div>
    </div> : null}
    {row.status === "WAITING_SUPPLIER_DISPATCH" && can("warranty.supplier_dispatch") ? <><label>Nhà cung cấp<input type="number" min="1" value={supplierId} onChange={(event) => setSupplierId(event.target.value)} /></label><div className={styles.actions}><button type="button" disabled={busy || !supplierId} onClick={() => execute(() => workflowApi.dispatchWarrantySupplier(row.id, { supplierId: Number(supplierId) }))}>Tạo lô trả nhà cung cấp</button></div></> : null}
  </section>;
}

export default function AfterSalesDecisionForm({ row, can, roleName, busy, execute }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [rejectionReasonCode, setRejectionReasonCode] = useState("");
  const policy = row.policySnapshot || {};
  const canReject = ["SERVICE_REVIEWING", "INSPECTING"].includes(row.status) && can("after_sales.approve");
  const isTechnicalStaff = String(roleName || "").trim().toUpperCase() === "TECHNICAL_STAFF";
  const warrantyWorkflow = row.type === "WARRANTY"
    ? <WarrantyWorkflowForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} />
    : null;
  if (isTechnicalStaff) return warrantyWorkflow;
  return <>{warrantyWorkflow}{row.type !== "WARRANTY" ? <section>
    <h4>Chính sách và quyết định</h4>
    <div className={styles.meta}><span>Bộ phận: <strong>{row.componentType || "MAIN_DEVICE"}</strong></span><span>Hạn đổi: <strong>{policy.exchangeExpiresAt ? new Date(policy.exchangeExpiresAt).toLocaleDateString("vi-VN") : "Không áp dụng"}</strong></span><span>Hạn bảo hành: <strong>{policy.warrantyExpiresAt ? new Date(policy.warrantyExpiresAt).toLocaleDateString("vi-VN") : "Cần thẩm định"}</strong></span></div>
    {row.type === "RETURN" ? <p className={styles.error}>Trả hàng/hoàn tiền không phải quyền mặc định trong chính sách nguồn và cần BOD phê duyệt ngoại lệ.</p> : null}
    {canReject ? <><label>Lý do từ chối<select value={rejectionReasonCode} onChange={(event) => setRejectionReasonCode(event.target.value)}><option value="">Chọn kết luận</option>{rejectionReasons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></> : null}
    <label>Ghi chú thẩm định<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
    {["RETURN_APPROVED", "EXCHANGE_APPROVED"].includes(row.status) ? <label>Số tiền hoặc chênh lệch<input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} /></label> : null}
    <div className={styles.actions}>
      {canReject ? <button type="button" disabled={busy || !rejectionReasonCode || !note.trim()} onClick={() => execute(() => workflowApi.updateAfterSalesCase(row.id, "reject", { rejectionReasonCode, note }))}>Từ chối có lý do</button> : null}
      {row.status === "RETURN_APPROVED" && can("after_sales.refund") ? <button type="button" disabled={busy || !amount} onClick={() => execute(() => workflowApi.refundAfterSalesCase(row.id, { amount: Number(amount) }, crypto.randomUUID()))}>Hoàn tiền sandbox</button> : null}
      {row.status === "EXCHANGE_APPROVED" && can("after_sales.approve") ? <button type="button" disabled={busy} onClick={() => execute(() => workflowApi.createAfterSalesReplacement(row.id, { priceDifference: Number(amount || 0), note }))}>Tạo đơn đổi</button> : null}
    </div>
  </section> : null}</>;
}

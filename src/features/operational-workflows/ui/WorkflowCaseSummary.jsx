import { getWorkflowStatusLabel, getWorkflowTypeLabel } from "@/shared/lib/operationalStatusLabels";
import { formatDateTime, formatNumber } from "@/shared/lib/formatters";
import styles from "../styles/WorkflowCaseDetail.module.css";

const warrantyCauseLabels = {
  MANUFACTURER_DEFECT: "Lỗi kỹ thuật từ nhà sản xuất",
  SHIPPING_DAMAGE: "Hư hỏng trong quá trình vận chuyển",
  OUT_OF_WARRANTY: "Hết thời hạn bảo hành",
  INVALID_PURCHASE_PROOF: "Chứng từ mua hàng không hợp lệ",
  SEAL_DAMAGED: "Tem hỏng hoặc có dấu hiệu tháo máy",
  UNAUTHORIZED_REPAIR: "Tự sửa hoặc sửa ngoài hệ thống ủy quyền",
  NORMAL_WEAR: "Hao mòn tự nhiên",
  CUSTOMER_DAMAGE: "Hư hỏng do khách hàng",
  SERIAL_INVALID: "Số sê-ri không hợp lệ",
  ANIMAL_OR_INSECT: "Động vật hoặc côn trùng xâm nhập",
  FORCE_MAJEURE: "Thiên tai hoặc sự cố bất khả kháng",
  MISUSE_OR_ENVIRONMENT: "Sử dụng sai hướng dẫn hoặc môi trường không phù hợp",
  NON_VN_MARKET: "Không dành cho thị trường Việt Nam",
  UNAUTHORIZED_ACCESSORY: "Phụ kiện hoặc phần mềm không chính hãng",
  NO_FAULT_FOUND: "Không phát hiện lỗi",
};

function compact(values) {
  return values.filter(Boolean).join(" · ");
}

function itemName(item, index) {
  return item.product?.name || item.productName || item.faultyProduct?.product?.name || `Mặt hàng ${index + 1}`;
}

const ROLE_LABELS = {
  SYSTEM_ADMIN: "Quản trị hệ thống",
  PRODUCT_MANAGER: "Quản lý sản phẩm",
  OPERATIONS_MANAGER: "Quản lý vận hành",
  BOD: "Ban điều hành",
  STORE_SUPERVISOR: "Giám sát chi nhánh",
  POS_STAFF: "Nhân viên bán hàng",
  CUSTOMER_SERVICE_STAFF: "Chăm sóc khách hàng",
  WAREHOUSE_STAFF: "Nhân viên kho",
  TECHNICAL_STAFF: "Kỹ thuật viên",
};

function getRoleLabel(roleName) {
  return ROLE_LABELS[roleName] || roleName || "Không rõ vai trò";
}

const DOMAIN_LABELS = {
  shortages: "Thiếu hàng",
  purchaseOrders: "Đơn mua nhà cung cấp",
  afterSales: "Bảo hành / đổi trả",
  externalRepairs: "Sửa ngoài bảo hành",
  supplierReturns: "Trả hàng nhà cung cấp",
};

export default function WorkflowCaseSummary({ domain, row }) {
  const items = Array.isArray(row.items) && row.items.length
    ? row.items
    : row.product
      ? [{ product: row.product, quantity: row.requestedQuantity ?? row.quantity }]
      : [];
  const location = compact([
    row.warehouse?.branch?.name || row.branch?.name,
    row.warehouse?.name,
  ]);
  const partner = row.supplier?.name || row.customer?.fullName || row.customerName || "";
  const customerPhone = row.customer?.phone || "";
  const customerEmail = row.customer?.email || "";
  const customerAddress = row.customer?.address || "";
  const requester = row.requester?.fullName || row.requestedByUser?.fullName || row.createdByUser?.fullName || "";
  const sourcing = row.sourcingDecision || row.sourcingSnapshot?.decision || "";
  const note = row.reason || row.note || row.description || "";
  const technicalProposal = domain === "afterSales" && row.status === "WAITING_REPLACEMENT_APPROVAL";
  const isWalkIn = row.policySnapshot?.source === "TECHNICAL_WALK_IN";
  const purchaseBranch = row.sourceOrder?.branch?.name || "";
  const supplierRmaCode = domain === "supplierReturns" && row.code
    ? row.supplierRmaCode || `RMA-${row.code}`
    : "";

  return (
    <section className={`${styles.summary} ${domain === "afterSales" ? styles.warrantySummary : ""}`} aria-label="Thông tin ra quyết định">
      <div className={styles.summaryGrid}>
        <div><span>Loại hồ sơ</span><strong>{getWorkflowTypeLabel(row.type, DOMAIN_LABELS[domain] || "Hồ sơ nghiệp vụ")}</strong></div>
        <div><span>Trạng thái</span><strong>{getWorkflowStatusLabel(row.status)}</strong></div>
        {location ? <div><span>Phạm vi</span><strong>{location}</strong></div> : null}
        {partner ? <div><span>Đối tác / khách hàng</span><strong>{partner}</strong></div> : null}
        {supplierRmaCode ? <div><span>{"M\u00e3 RMA t\u1ef1 \u0111\u1ed9ng"}</span><strong>{supplierRmaCode}</strong></div> : null}
        {customerPhone ? <div><span>Số điện thoại khách hàng</span><strong><a href={`tel:${customerPhone}`}>{customerPhone}</a></strong></div> : null}
        {customerEmail ? <div><span>Email khách hàng</span><strong><a href={`mailto:${customerEmail}`}>{customerEmail}</a></strong></div> : null}
        {customerAddress ? <div><span>Địa chỉ khách hàng</span><strong>{customerAddress}</strong></div> : null}
        {isWalkIn ? <div><span>Nguồn tạo phiếu</span><strong>Tiếp nhận tại chi nhánh</strong></div> : null}
        {isWalkIn && purchaseBranch ? <div><span>Chi nhánh bán</span><strong>{purchaseBranch}</strong></div> : null}
        {isWalkIn && row.branch?.name ? <div><span>Chi nhánh tiếp nhận</span><strong>{row.branch.name}</strong></div> : null}
        {requester ? <div><span>Người yêu cầu</span><strong>{requester}</strong></div> : null}
        {sourcing ? <div><span>Kết quả tìm nguồn</span><strong>{sourcing}</strong></div> : null}
      </div>

      {note ? <div className={styles.summaryNote}><span>Lý do / ghi chú</span><p>{note}</p></div> : null}

      {technicalProposal ? (
        <div className={styles.summaryNote}>
          <span>Nguồn đề xuất đổi máy</span>
          <p>
            <strong>{row.assignedTech?.fullName || "Technical phụ trách"}</strong> đã hoàn tất kiểm tra và gửi đề xuất lên Giám sát chi nhánh.
          </p>
          <p>Kết luận: {row.inspectionResult === "WARRANTY_ELIGIBLE" ? "Có lỗi và còn đủ điều kiện bảo hành" : row.inspectionResult || "-"}</p>
          <p>Lỗi phát hiện: {(row.selectedFaultCodes || []).join(", ") || "-"}</p>
          <p>Nguyên nhân chính sách: {warrantyCauseLabels[row.warrantyCauseCode] || row.warrantyCauseCode || "Chưa ghi nhận"}</p>
          <p>Checklist: {(row.inspectionChecklist || []).join(", ") || "-"}</p>
          <p>Ghi chú Technical: {row.inspectionNote || "-"}</p>
        </div>
      ) : null}

      {domain === "afterSales" && row.resolutionType === "REPLACEMENT" ? (
        <div className={styles.summaryNote}>
          <span>Kết quả đổi máy bảo hành</span>
          <p>Kết quả xử lý: <strong>{row.resolutionNote || "Đã đổi sản phẩm bảo hành"}</strong></p>
          <p>Mã máy cũ: <strong>{row.replacement?.originalProductSerial?.serialNumber || row.actualSerialNumber || row.serialNumber || "-"}</strong></p>
          <p>Mã máy mới: <strong>{row.replacement?.replacementProductSerial?.serialNumber || "-"}</strong></p>
          <p>Hoàn tất lúc: {row.completedAt ? formatDateTime(row.completedAt) : "Chưa hoàn tất"}</p>
        </div>
      ) : null}

      {domain === "externalRepairs" && row.externalRepair ? (
        <div className={styles.summaryNote}>
          <span>Thông tin sửa ngoài</span>
          <p>Lý do ngoài bảo hành: {row.externalRepair.outOfWarrantyReason || "-"}</p>
          <p>Đề xuất sửa: {row.externalRepair.repairDescription || "-"}</p>
          <p>Kết quả Technical: {row.inspectionNote || row.externalRepair.technicalInspectionNote || "-"}</p>
          <p>Technical thực hiện: {row.assignedTech?.fullName || "-"}</p>
          <p>Ngày mua: {row.sourceOrder?.createdAt ? formatDateTime(row.sourceOrder.createdAt) : "-"}</p>
          <p>Ngày hết bảo hành: {row.warrantyEndDate ? formatDateTime(row.warrantyEndDate) : "-"}</p>
          <p>Chi phí dự kiến: {row.externalRepair.estimatedRepairCost != null ? formatNumber(row.externalRepair.estimatedRepairCost) : "Chưa có"}</p>
          <p>Đơn vị sửa chữa: {row.externalRepair.externalRepairUnitName || "Dịch vụ sửa chữa mock"}</p>
          <p>Kết quả sửa chữa: {row.externalRepair.externalRepairResult || "Chưa nhận lại"}</p>
        </div>
      ) : null}

      {["afterSales", "externalRepairs", "supplierReturns"].includes(domain) && row.history?.length ? (
        <div className={`${styles.summaryItems} ${styles.historySection}`}>
          <span>Lịch sử chuyển bước</span>
          {row.history.map((entry) => (
            <div key={entry.id}>
              <strong>{getWorkflowStatusLabel(entry.toStatus)}</strong>
              <span>{entry.actor?.fullName || entry.actor?.email || `Người dùng #${entry.changedBy}`} · {getRoleLabel(entry.actor?.role?.name)}</span>
              <span>{entry.note || "Không có ghi chú"} · {formatDateTime(entry.createdAt)}</span>
            </div>
          ))}
        </div>
      ) : null}

      {items.length ? (
        <div className={styles.summaryItems}>
          <span>Mặt hàng liên quan</span>
          {items.map((item, index) => (
            <div key={item.id || item.productId || item.faultyProductId || index}>
              <strong>{itemName(item, index)}</strong>
              <span>SKU: {item.product?.sku || item.sku || item.faultyProduct?.product?.sku || "-"}</span>
              <span>SL: {item.quantity ?? item.requestedQuantity ?? 0}</span>
              {domain === "supplierReturns" && item.faultyProduct?.reason ? <span>{"L\u1ed7i ghi nh\u1eadn"}: {item.faultyProduct.reason}</span> : null}
              {domain === "supplierReturns" && item.faultyProduct?.serialNumber ? <span>{"M\u00e3 thi\u1ebft b\u1ecb"}: {item.faultyProduct.serialNumber}</span> : null}
            </div>
          ))}
        </div>
      ) : <p className={styles.summaryEmpty}>Hồ sơ chưa có mặt hàng chi tiết.</p>}
    </section>
  );
}

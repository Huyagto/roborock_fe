import Modal from "@/shared/ui/overlay/Modal";
import {
  getServiceTicketStatusLabel,
} from "@/features/customer-care/logic/model/customerCarePresentation";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";

const terminalStatuses = new Set(["RESOLVED", "CLOSED", "CANCELLED"]);

function Facts({ children }) {
  return <dl className={styles.complaintFacts}>{children}</dl>;
}

export default function ComplaintDetailModal({ complaint, resolution, onResolutionChange, onClose, onAction, loading, dateTime, getTicketTypeLabel }) {
  if (!complaint) return null;
  const terminal = terminalStatuses.has(complaint.status);
  const order = complaint.order || complaint.posOrder;
  return (
    <Modal open onClose={onClose} closeDisabled={loading} title={`Khiếu nại #${complaint.id}`} description={getServiceTicketStatusLabel(complaint.status)} className={`${styles.auditLogModal} ${styles.complaintDetail} ${styles.complaintDetailModal}`} bodyClassName={styles.auditLogDetail}>
      <section className={styles.complaintInfoSection}><h4>Thông tin khách hàng</h4><Facts><div><dt>Họ và tên</dt><dd>{complaint.customer?.fullName || "-"}</dd></div><div><dt>Số điện thoại</dt><dd>{complaint.customer?.phone || "-"}</dd></div><div><dt>Email</dt><dd>{complaint.customer?.email || "-"}</dd></div><div><dt>Địa chỉ</dt><dd>{complaint.customer?.address || "-"}</dd></div></Facts></section>
      <section className={styles.complaintInfoSection}><h4>Sản phẩm cần hỗ trợ và tư vấn</h4><Facts><div><dt>Sản phẩm</dt><dd>{complaint.product?.name || "Không liên kết sản phẩm"}</dd></div><div><dt>SKU</dt><dd>{complaint.product?.sku || "-"}</dd></div><div><dt>Loại yêu cầu</dt><dd>{getTicketTypeLabel(complaint.type)}</dd></div><div><dt>Chi nhánh tiếp nhận</dt><dd>{complaint.branch?.name || "-"}</dd></div></Facts></section>
      {order ? <section className={styles.complaintInfoSection}><h4>Đơn hàng liên quan</h4><Facts><div><dt>Mã đơn</dt><dd>{order.code || `#${order.id}`}</dd></div><div><dt>Nguồn đơn</dt><dd>{complaint.order ? "Đơn online" : "Đơn POS"}</dd></div><div><dt>Trạng thái</dt><dd>{order.status || "-"}</dd></div><div><dt>Ngày tạo</dt><dd>{dateTime(order.createdAt)}</dd></div><div><dt>Thanh toán</dt><dd>{order.paymentMethod || "-"}</dd></div>{complaint.order?.shippingAddress ? <div><dt>Địa chỉ giao hàng</dt><dd>{complaint.order.shippingAddress}</dd></div> : null}</Facts></section> : null}
      <section className={styles.complaintInfoSection}><h4>Nội dung khiếu nại</h4><Facts><div><dt>Tiêu đề</dt><dd>{complaint.subject || "-"}</dd></div><div><dt>Tạo lúc</dt><dd>{dateTime(complaint.createdAt)}</dd></div><div className={styles.complaintFactFull}><dt>Nội dung</dt><dd>{complaint.message || "-"}</dd></div>{complaint.resolution ? <div className={styles.complaintFactFull}><dt>Kết quả xử lý</dt><dd>{complaint.resolution}</dd></div> : null}</Facts></section>
      {!terminal ? <label className={styles.complaintResolutionField}>Ghi chú xử lý<textarea value={resolution} onChange={(event) => onResolutionChange(event.target.value)} placeholder="Ghi lại nội dung trao đổi hoặc kết quả xử lý trước khi hoàn tất" /></label> : null}
      <div className={styles.complaintActions}>
        {complaint.status === "OPEN" ? <button type="button" onClick={() => onAction("SERVICE_REVIEWING", `Đã tiếp nhận khiếu nại #${complaint.id}.`)} disabled={loading}>Tiếp nhận</button> : null}
        {["SERVICE_REVIEWING", "WAITING_CUSTOMER"].includes(complaint.status) ? <button type="button" onClick={() => onAction(complaint.status === "WAITING_CUSTOMER" ? "SERVICE_REVIEWING" : "WAITING_CUSTOMER", complaint.status === "WAITING_CUSTOMER" ? "Đã tiếp tục xử lý khiếu nại." : "Đã chuyển sang chờ khách hàng phản hồi.")} disabled={loading}>{complaint.status === "WAITING_CUSTOMER" ? "Tiếp tục xử lý" : "Chờ khách phản hồi"}</button> : null}
        {["SERVICE_REVIEWING", "WAITING_CUSTOMER"].includes(complaint.status) ? <button type="button" onClick={() => onAction("RESOLVED", `Đã giải quyết khiếu nại #${complaint.id}.`)} disabled={loading || !resolution.trim()}>Đánh dấu đã giải quyết</button> : null}
        {complaint.status === "RESOLVED" ? <button type="button" onClick={() => onAction("CLOSED", `Đã đóng khiếu nại #${complaint.id}.`)} disabled={loading}>Đóng khiếu nại</button> : null}
      </div>
    </Modal>
  );
}

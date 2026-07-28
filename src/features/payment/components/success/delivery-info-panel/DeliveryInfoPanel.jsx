import styles from "../../../styles/success/delivery-info-panel/DeliveryInfoPanel.module.css";

const STATUS_LABELS = {
  PENDING_CONFIRMATION: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PREPARING: "Đang chuẩn bị hàng",
  READY_TO_SHIP: "Sẵn sàng giao hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Đã giao hàng",
  CANCELLED: "Đã hủy",
};

function TruckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M19.9547 9.14062L18.8609 6.40625C18.7681 6.1749 18.608 5.97674 18.4013 5.83745C18.1946 5.69815 17.9508 5.62414 17.7016 5.625H15V5C15 4.83424 14.9342 4.67527 14.8169 4.55806C14.6997 4.44085 14.5408 4.375 14.375 4.375H2.5C2.16848 4.375 1.85054 4.5067 1.61612 4.74112C1.3817 4.97554 1.25 5.29348 1.25 5.625V14.375C1.25 14.7065 1.3817 15.0245 1.61612 15.2589C1.85054 15.4933 2.16848 15.625 2.5 15.625H3.82812C3.96581 16.1628 4.27856 16.6394 4.71707 16.9798C5.15557 17.3202 5.69489 17.5049 6.25 17.5049C6.80511 17.5049 7.34443 17.3202 7.78293 16.9798C8.22144 16.6394 8.53419 16.1628 8.67188 15.625H12.5781C12.7158 16.1628 13.0286 16.6394 13.4671 16.9798C13.9056 17.3202 14.4449 17.5049 15 17.5049C15.5551 17.5049 16.0944 17.3202 16.5329 16.9798C16.9714 16.6394 17.2842 16.1628 17.4219 15.625H18.75C19.0815 15.625 19.3995 15.4933 19.6339 15.2589C19.8683 15.0245 20 14.7065 20 14.375V9.375C20.0003 9.29467 19.9849 9.21506 19.9547 9.14062Z"
        fill="white"
      />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M18.125 7.5C18.1252 7.4419 18.1173 7.38405 18.1016 7.32813L16.9805 3.40625C16.9051 3.14603 16.7476 2.91716 16.5315 2.75382C16.3153 2.59049 16.0522 2.50145 15.7812 2.5H4.21875C3.94784 2.50145 3.68467 2.59049 3.46853 2.75382C3.25239 2.91716 3.09488 3.14603 3.01953 3.40625L1.89922 7.32813C1.88319 7.38401 1.87504 7.44186 1.875 7.5V8.75C1.875 9.23514 1.98795 9.71362 2.20491 10.1475C2.42188 10.5815 2.73689 10.9589 3.125 11.25V16.875C3.125 17.0408 3.19085 17.1997 3.30806 17.3169C3.42527 17.4342 3.58424 17.5 3.75 17.5H16.25C16.4158 17.5 16.5747 17.4342 16.6919 17.3169C16.8092 17.1997 16.875 17.0408 16.875 16.875V11.25C17.2631 10.9589 17.5781 10.5815 17.7951 10.1475C18.012 9.71362 18.125 9.23514 18.125 8.75V7.5Z"
        fill="#4B5563"
      />
    </svg>
  );
}

function formatDeliveryDate(createdAt) {
  const base = createdAt ? new Date(createdAt) : new Date();
  const eta = new Date(base.getTime() + 3 * 24 * 60 * 60 * 1000);
  const weekday = eta.toLocaleDateString("vi-VN", { weekday: "long" });
  const dateLabel = eta.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  return `${weekday}, ${dateLabel}`;
}

export default function DeliveryInfoPanel({ createdAt, status, branch, isLoading = false }) {
  const statusLabel = STATUS_LABELS[status] || status || "Chờ xác nhận";
  const hasBranch = branch?.name || branch?.address;

  return (
    <div className={styles.sidePanel}>
      <div className={styles.deliveryCard}>
        <div className={styles.deliveryBadge}>
          <TruckIcon />
          <span className={styles.deliveryBadgeText}>Giao hàng dự kiến</span>
        </div>

        <h3 className={styles.deliveryDate}>
          {isLoading ? "Đang xác nhận lịch giao" : formatDeliveryDate(createdAt)}
        </h3>
        <p className={styles.deliveryWindow}>{isLoading ? "Vui lòng chờ trong giây lát" : "08:00 - 18:00"}</p>

        <div className={styles.deliveryStatus}>
          <span className={styles.statusDot} />
          <span className={styles.statusText}>{isLoading ? "Đang đồng bộ đơn hàng" : statusLabel}</span>
        </div>
      </div>

      <div className={styles.branchCard}>
        <div className={styles.branchLabel}>
          <StoreIcon />
          <span className={styles.branchLabelText}>Chi nhánh thực hiện</span>
        </div>

        <h4 className={styles.branchName}>
          {isLoading ? "Đang xác định chi nhánh" : hasBranch ? branch.name : "Đang xác định chi nhánh"}
        </h4>
        <p className={styles.branchAddress}>
          {isLoading
            ? "Chi nhánh phụ trách sẽ được cập nhật ngay sau khi đơn hàng đồng bộ xong."
            : hasBranch
              ? branch.address
              : "Chi nhánh gần bạn nhất sẽ sớm liên hệ để xác nhận đơn hàng."}
        </p>
      </div>
    </div>
  );
}

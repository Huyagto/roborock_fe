"use client";

import styles from "../../styles/pending/PaymentStatusCard.module.css";

const STATUS_LABELS = {
  CREATED: "Đang khởi tạo",
  PENDING: "Đang chờ thanh toán",
  SUCCEEDED: "Thanh toán thành công",
  FAILED: "Thanh toán thất bại",
  EXPIRED: "Giao dịch hết hạn",
  PENDING_CONFIRMATION: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PREPARING: "Đang chuẩn bị hàng",
  READY_TO_SHIP: "Sẵn sàng giao hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Đã giao hàng",
  CANCELLED: "Đã hủy",
};

export default function PaymentStatusCard({
  orderRef,
  totalAmount,
  status = "PENDING_CONFIRMATION",
  isLoading = false,
  error = "",
  onViewOrder,
  onRefresh,
}) {
  return (
    <div className={styles.statusCard}>
      <div className={styles.statusSidebar}>
        <div className={styles.spinnerWrapper}>
          <svg className={styles.spinnerSvg} viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M121.598 64C121.598 32.1884 95.81 6.39998 63.9984 6.39998C32.1868 6.39998 6.39844 32.1884 6.39844 64C6.39844 95.8116 32.1868 121.6 63.9984 121.6C95.81 121.6 121.598 95.8116 121.598 64Z"
              stroke="#E5E7EB"
              strokeWidth="2.56"
            />
            <path
              className={styles.spinnerArc}
              d="M121.598 64C121.598 32.1884 95.81 6.39998 63.9984 6.39998C32.1868 6.39998 6.39844 32.1884 6.39844 64C6.39844 95.8116 32.1868 121.6 63.9984 121.6C95.81 121.6 121.598 95.8116 121.598 64Z"
              stroke="#1A1A1A"
              strokeWidth="2.56"
              strokeLinecap="round"
              strokeDasharray="268.8 362.24"
            />
          </svg>
          <div className={styles.cardIconWrapper}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M15 2.5C8.107 2.5 2.5 8.107 2.5 15S8.107 27.5 15 27.5 27.5 21.893 27.5 15 21.893 2.5 15 2.5Zm5.663 10.288-6.25 6.25a.938.938 0 0 1-1.326 0l-3.125-3.125a.938.938 0 1 1 1.326-1.326l2.462 2.462 5.587-5.587a.938.938 0 1 1 1.326 1.326Z"
                fill="#1F2937"
              />
            </svg>
          </div>
        </div>

        <span className={styles.statusLabel}>Trạng thái</span>
        <span className={styles.statusBadge}>{isLoading ? "Đang tải" : STATUS_LABELS[status] || status}</span>
      </div>

      <div className={styles.statusDetails}>
        <h1 className={styles.detailsTitle}>Đang xác nhận thanh toán</h1>
        <p className={styles.detailsDescription}>
          Đơn hàng chỉ được tạo và chuyển cho nhân viên chăm sóc khách hàng
          sau khi cổng thanh toán xác nhận giao dịch thành công.
        </p>
        {error && <p className={styles.errorText}>{error}</p>}

        <div className={styles.detailsDivider} />

        <div className={styles.detailsMeta}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Mã giao dịch</span>
            <span className={styles.metaValue}>{orderRef}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Tổng tiền</span>
            <span className={styles.metaValue}>{totalAmount}</span>
          </div>
        </div>

        <div className={styles.detailsActions}>
          <button className={styles.primaryBtn} onClick={onViewOrder}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M15.5855 9.39792L10.523 14.4604C10.4174 14.566 10.2743 14.6253 10.125 14.6253C9.97573 14.6253 9.83258 14.566 9.72703 14.4604C9.62148 14.3549 9.56219 14.2117 9.56219 14.0624C9.56219 13.9132 9.62148 13.77 9.72703 13.6645L13.8298 9.56245H2.8125C2.66332 9.56245 2.52024 9.50318 2.41475 9.39769C2.30926 9.29221 2.25 9.14913 2.25 8.99995C2.25 8.85076 2.30926 8.70769 2.41475 8.6022C2.52024 8.49671 2.66332 8.43745 2.8125 8.43745H13.8298L9.72703 4.33542C9.62148 4.22987 9.56219 4.08671 9.56219 3.93745C9.56219 3.78818 9.62148 3.64503 9.72703 3.53948C9.83258 3.43393 9.97573 3.37463 10.125 3.37463C10.2743 3.37463 10.4174 3.43393 10.523 3.53948L15.5855 8.60198C15.6378 8.65422 15.6793 8.71626 15.7076 8.78454C15.7359 8.85283 15.7504 8.92603 15.7504 8.99995C15.7504 9.07387 15.7359 9.14706 15.7076 9.21535C15.6793 9.28364 15.6378 9.34567 15.5855 9.39792Z"
                fill="white"
              />
            </svg>
            Quay lại checkout
          </button>
          <button className={styles.secondaryBtn} onClick={onRefresh}>
            Tải lại
          </button>
        </div>
      </div>
    </div>
  );
}

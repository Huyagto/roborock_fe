"use client";

import styles from "./PaymentStatusCard.module.css";

export default function PaymentStatusCard({ orderRef, totalAmount, onViewOrder, onRefresh }) {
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
                d="M26.25 5.625H3.75C3.25272 5.625 2.77581 5.82254 2.42417 6.17417C2.07254 6.52581 1.875 7.00272 1.875 7.5V22.5C1.875 22.9973 2.07254 23.4742 2.42417 23.8258C2.77581 24.1775 3.25272 24.375 3.75 24.375H26.25C26.7473 24.375 27.2242 24.1775 27.5758 23.8258C27.9275 23.4742 28.125 22.9973 28.125 22.5V7.5C28.125 7.00272 27.9275 6.52581 27.5758 6.17417C27.2242 5.82254 26.7473 5.625 26.25 5.625ZM26.25 7.5V10.3125H3.75V7.5H26.25ZM26.25 22.5H3.75V12.1875H26.25V22.5ZM24.375 19.6875C24.375 19.9361 24.2762 20.1746 24.1004 20.3504C23.9246 20.5262 23.6861 20.625 23.4375 20.625H19.6875C19.4389 20.625 19.2004 20.5262 19.0246 20.3504C18.8488 20.1746 18.75 19.9361 18.75 19.6875C18.75 19.4389 18.8488 19.2004 19.0246 19.0246C19.2004 18.8488 19.4389 18.75 19.6875 18.75H23.4375C23.6861 18.75 23.9246 18.8488 24.1004 19.0246C24.2762 19.2004 24.375 19.4389 24.375 19.6875ZM16.875 19.6875C16.875 19.9361 16.7762 20.1746 16.6004 20.3504C16.4246 20.5262 16.1861 20.625 15.9375 20.625H14.0625C13.8139 20.625 13.5754 20.5262 13.3996 20.3504C13.2238 20.1746 13.125 19.9361 13.125 19.6875C13.125 19.4389 13.2238 19.2004 13.3996 19.0246C13.5754 18.8488 13.8139 18.75 14.0625 18.75H15.9375C16.1861 18.75 16.4246 18.8488 16.6004 19.0246C16.7762 19.2004 16.875 19.4389 16.875 19.6875Z"
                fill="#1F2937"
              />
            </svg>
          </div>
        </div>

        <span className={styles.statusLabel}>Status</span>
        <span className={styles.statusBadge}>Pending</span>
      </div>

      <div className={styles.statusDetails}>
        <h1 className={styles.detailsTitle}>Verifying your payment...</h1>
        <p className={styles.detailsDescription}>
          We are currently waiting for confirmation from your bank. This usually takes less than 2
          minutes. You can safely refresh this page or check your email for the confirmation
          receipt.
        </p>

        <div className={styles.detailsDivider} />

        <div className={styles.detailsMeta}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Order Reference</span>
            <span className={styles.metaValue}>{orderRef}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Total Amount</span>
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
            View Order Status
          </button>
          <button className={styles.secondaryBtn} onClick={onRefresh}>
            Refresh Page
          </button>
        </div>
      </div>
    </div>
  );
}

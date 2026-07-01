"use client";

import { useState } from "react";

import { TRACKING_STEPS, formatOrderDate, getTrackingStepIndex } from "../../utils/orderStatus";
import styles from "./OrderTrackingSidebar.module.css";

function PackageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M15.1875 2.25H6.1875C6.03832 2.25 5.89524 2.30926 5.78975 2.41475C5.68426 2.52024 5.625 2.66332 5.625 2.8125V5.625H2.8125C2.66332 5.625 2.52024 5.68426 2.41475 5.78975C2.30926 5.89524 2.25 6.03832 2.25 6.1875V15.1875C2.25 15.3367 2.30926 15.4798 2.41475 15.5852C2.52024 15.6907 2.66332 15.75 2.8125 15.75H11.8125C11.9617 15.75 12.1048 15.6907 12.2102 15.5852C12.3157 15.4798 12.375 15.3367 12.375 15.1875V12.375H15.1875C15.3367 12.375 15.4798 12.3157 15.5852 12.2102C15.6907 12.1048 15.75 11.9617 15.75 11.8125V2.8125C15.75 2.66332 15.6907 2.52024 15.5852 2.41475C15.4798 2.30926 15.3367 2.25 15.1875 2.25Z"
        fill="#9CA3AF"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M15.1875 2.25H6.1875C6.03832 2.25 5.89524 2.30926 5.78975 2.41475C5.68426 2.52024 5.625 2.66332 5.625 2.8125V5.625H2.8125C2.66332 5.625 2.52024 5.68426 2.41475 5.78975C2.30926 5.89524 2.25 6.03832 2.25 6.1875V15.1875C2.25 15.3367 2.30926 15.4798 2.41475 15.5852C2.52024 15.6907 2.66332 15.75 2.8125 15.75H11.8125C11.9617 15.75 12.1048 15.6907 12.2102 15.5852C12.3157 15.4798 12.375 15.3367 12.375 15.1875V12.375H15.1875C15.3367 12.375 15.4798 12.3157 15.5852 12.2102C15.6907 12.1048 15.75 11.9617 15.75 11.8125V2.8125C15.75 2.66332 15.6907 2.52024 15.5852 2.41475C15.4798 2.30926 15.3367 2.25 15.1875 2.25ZM11.25 14.625H3.375V6.75H11.25V14.625ZM14.625 11.25H12.375V6.1875C12.375 6.03832 12.3157 5.89524 12.2102 5.78975C12.1048 5.68426 11.9617 5.625 11.8125 5.625H6.75V3.375H14.625V11.25Z"
        fill="#9CA3AF"
      />
    </svg>
  );
}

function SupportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M14.1954 3.84328C13.5225 3.16363 12.7222 2.62337 11.8402 2.25345C10.9582 1.88353 10.0119 1.69121 9.05555 1.6875H9C7.0606 1.6875 5.20064 2.45792 3.82928 3.82928C2.45792 5.20064 1.6875 7.0606 1.6875 9V12.9375C1.6875 13.3851 1.86529 13.8143 2.18176 14.1307C2.49822 14.4472 2.92745 14.625 3.375 14.625H4.5C4.94755 14.625 5.37678 14.4472 5.69324 14.1307C6.00971 13.8143 6.1875 13.3851 6.1875 12.9375V10.125C6.1875 9.67745 6.00971 9.24822 5.69324 8.93176C5.37678 8.61529 4.94755 8.4375 4.5 8.4375H2.83781C2.94629 7.26464 3.38684 6.147 4.10781 5.21557C4.82879 4.28415 5.80033 3.57752 6.90855 3.17852C8.01678 2.77952 9.21578 2.70468 10.365 2.96276C11.5143 3.22085 12.5661 3.80117 13.3973 4.6357C14.4132 5.65689 15.0381 7.00248 15.1629 8.4375H13.5C13.0524 8.4375 12.6232 8.61529 12.3068 8.93176C11.9903 9.24822 11.8125 9.67745 11.8125 10.125V12.9375C11.8125 13.3851 11.9903 13.8143 12.3068 14.1307C12.6232 14.4472 13.0524 14.625 13.5 14.625H15.1875C15.1875 15.0726 15.0097 15.5018 14.6932 15.8182C14.3768 16.1347 13.9476 16.3125 13.5 16.3125H9.5625C9.41332 16.3125 9.27024 16.3718 9.16475 16.4773C9.05926 16.5827 9 16.7258 9 16.875C9 17.0242 9.05926 17.1673 9.16475 17.2727C9.27024 17.3782 9.41332 17.4375 9.5625 17.4375H13.5C14.2459 17.4375 14.9613 17.1412 15.4887 16.6137C16.0162 16.0863 16.3125 15.3709 16.3125 14.625V9C16.3162 8.04345 16.1311 7.09556 15.7678 6.21067C15.4045 5.32578 14.8702 4.52129 14.1954 3.84328Z"
        fill="#1F2937"
      />
    </svg>
  );
}

export default function OrderTrackingSidebar({ order, status, createdAt, onContactSupport }) {
  const [copied, setCopied] = useState(false);
  const trackingCode = order?.trackingCode || order?.shippingCode || order?.code || "-";
  const currentIndex = getTrackingStepIndex(status);
  const steps = [...TRACKING_STEPS].reverse();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.codeCard}>
        <div className={styles.codeInfo}>
          <div className={styles.codeIconWrapper}>
            <PackageIcon />
          </div>
          <div>
            <p className={styles.codeLabel}>Mã vận đơn</p>
            <p className={styles.codeValue}>{trackingCode}</p>
          </div>
        </div>
        <button type="button" className={styles.copyBtn} onClick={handleCopy} aria-label="Sao chép mã vận đơn">
          <CopyIcon />
        </button>
        {copied ? <span className={styles.copiedToast}>Đã sao chép</span> : null}
      </div>

      <div className={styles.timelineCard}>
        <div className={styles.timelineHeader}>
          <h3 className={styles.timelineTitle}>Lịch trình chi tiết</h3>
        </div>

        <div className={styles.timelineList}>
          <div className={styles.timelineLine} />

          {steps.map((step, reversedIndex) => {
            const originalIndex = TRACKING_STEPS.length - 1 - reversedIndex;
            const isDone = originalIndex < currentIndex;
            const isCurrent = originalIndex === currentIndex;
            const state = isCurrent ? "current" : isDone ? "done" : "pending";

            return (
              <div key={step.key} className={styles.timelineItem}>
                <span className={`${styles.timelineDot} ${styles[`timelineDot_${state}`]}`} />
                <p className={`${styles.timelineLabel} ${styles[`timelineLabel_${state}`]}`}>{step.label}</p>
                <p className={styles.timelineDescription}>{step.description}</p>
                <p className={styles.timelineMeta}>
                  {originalIndex === 0 && createdAt
                    ? formatOrderDate(createdAt)
                    : isCurrent
                      ? "Cập nhật gần nhất"
                      : isDone
                        ? "Đã hoàn tất"
                        : "Chưa cập nhật"}
                </p>
              </div>
            );
          })}
        </div>

        <div className={styles.supportSection}>
          <button type="button" className={styles.supportBtn} onClick={onContactSupport}>
            <SupportIcon />
            <span>Liên hệ hỗ trợ đơn hàng</span>
          </button>
          <p className={styles.supportCaption}>Gặp vấn đề? Chúng tôi sẵn sàng hỗ trợ bạn 24/7.</p>
        </div>
      </div>
    </div>
  );
}

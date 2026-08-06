import Image from "next/image";
import { formatNumber } from "@/shared/lib/formatters";

import styles from "../styles/CheckoutComponents.module.css";
import { getCodDeposit } from "../logic/checkout-page/codDepositModel";

function ArrowRightIcon() {
  return (
    <svg width="13" height="14" viewBox="0 0 13 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M12.2768 7.46433L8.3393 11.4018C8.21601 11.5251 8.0488 11.5944 7.87445 11.5944C7.7001 11.5944 7.53289 11.5251 7.40961 11.4018C7.28633 11.2785 7.21707 11.1113 7.21707 10.937C7.21707 10.7626 7.28633 10.5954 7.40961 10.4721L10.2266 7.65628H2.1875C2.01345 7.65628 1.84653 7.58714 1.72346 7.46407C1.60039 7.341 1.53125 7.17408 1.53125 7.00003C1.53125 6.82599 1.60039 6.65907 1.72346 6.536C1.84653 6.41292 2.01345 6.34378 2.1875 6.34378H10.2266L7.4107 3.52628C7.28742 3.403 7.21816 3.23579 7.21816 3.06144C7.21816 2.88709 7.28742 2.71988 7.4107 2.5966C7.53399 2.47331 7.7012 2.40405 7.87555 2.40405C8.0499 2.40405 8.21711 2.47331 8.34039 2.5966L12.2779 6.5341C12.3391 6.59515 12.3876 6.66768 12.4207 6.74754C12.4538 6.8274 12.4707 6.913 12.4706 6.99944C12.4705 7.08588 12.4534 7.17144 12.4201 7.25122C12.3868 7.331 12.3381 7.40343 12.2768 7.46433Z"
        fill="white"
      />
    </svg>
  );
}

function formatVnd(value) {
  return formatNumber(value);
}

export default function CheckoutOrderSummary({
  items,
  totals,
  paymentMethod,
  onConfirm,
  disabled = false,
  isSubmitting = false,
  isLoading = false,
  error = "",
  blockReason = "",
}) {
  const { subtotal, tax = 0, shippingFee = 0, total = subtotal + tax + shippingFee } = totals;
  const hasItems = items.length > 0;
  const codDeposit = getCodDeposit(total);

  return (
    <aside className={styles.orderSummary}>
      <h3 className={styles.summaryTitle}>Tóm tắt đơn hàng</h3>

      <div className={styles.summaryItems}>
        {isLoading ? (
          <p className={styles.summaryItemName}>Đang tải sản phẩm trong đơn hàng...</p>
        ) : hasItems ? (
          items.map((item) => (
            <div key={item.id} className={styles.summaryItem}>
              <div className={styles.summaryItemImage}>
                <Image
                  src={item.image}
                  alt={item.name}
                  width={64}
                  height={64}
                  className={styles.summaryItemImg}
                />
              </div>
              <div className={styles.summaryItemInfo}>
                <p className={styles.summaryItemName}>{item.name}</p>
                <p className={styles.summaryItemQty}>Số lượng: {String(item.qty).padStart(2, "0")}</p>
                <p className={styles.summaryItemPrice}>{formatVnd(item.price)} VNĐ</p>
              </div>
            </div>
          ))
        ) : (
          <p className={styles.summaryItemName}>Chưa có sản phẩm trong đơn hàng.</p>
        )}
      </div>

      <div className={styles.summaryPricing}>
        <div className={styles.pricingRow}>
          <span className={styles.pricingLabel}>Tạm tính</span>
          <span className={styles.pricingValue}>{isLoading ? "Đang tải..." : `${formatVnd(subtotal)} VNĐ`}</span>
        </div>
        <div className={styles.pricingRow}>
          <span className={styles.pricingLabel}>Thuế VAT 10%</span>
          <span className={styles.pricingValue}>{isLoading ? "Đang tải..." : `${formatVnd(tax)} VNĐ`}</span>
        </div>
        <div className={styles.pricingRow}>
          <span className={styles.pricingLabel}>Phí vận chuyển</span>
          <span className={styles.pricingValue}>{isLoading ? "Đang tải..." : `${formatVnd(shippingFee)} VNĐ
          
          
           `}</span>
        </div>
      </div>

      <div className={styles.summaryDivider} />

      {paymentMethod === "COD" && !isLoading ? (
        <div className={styles.depositSummary}>
          <div><span>Cọc thanh toán ngay</span><strong>{formatVnd(codDeposit.depositAmount)} VNĐ</strong></div>
          <div><span>COD còn lại khi nhận hàng</span><strong>{formatVnd(codDeposit.codAmountDue)} VNĐ</strong></div>
          <p>Tiền cọc dùng để xác nhận đơn và xử lý chi phí giao hoàn nếu khách từ chối nhận hàng.</p>
        </div>
      ) : null}

      <div className={styles.summaryTotal}>
        <div className={styles.totalAmount}>{isLoading ? "Đang tải..." : formatVnd(total)}</div>
        <div className={styles.totalMeta}>
          <span className={styles.totalCurrency}>VNĐ</span>
          <span className={styles.totalLabel}>Tổng cộng</span>
        </div>
      </div>

      <button className={styles.confirmBtn} onClick={onConfirm} type="button" disabled={isLoading || isSubmitting || !hasItems || disabled}>
        <ArrowRightIcon />
        {isSubmitting ? "Đang tạo đơn..." : isLoading ? "Đang tải đơn hàng..." : "Xác nhận đơn hàng"}
      </button>
      {blockReason && <p className={styles.summaryHint}>{blockReason}</p>}
      {error && <p className={styles.summaryError}>{error}</p>}

      <p className={styles.termsText}>
        Bằng cách nhấn xác nhận, bạn đồng ý với{" "}
        <a href="#" className={styles.termsLink}>
          điều khoản dịch vụ
        </a>
        .
      </p>
    </aside>
  );
}

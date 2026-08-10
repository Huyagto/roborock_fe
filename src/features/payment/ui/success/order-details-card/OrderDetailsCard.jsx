import styles from "../../../styles/success/order-details-card/OrderDetailsCard.module.css";
import { formatVnd } from "@/shared/lib/formatters";

const PAYMENT_METHOD_LABELS = {
  COD: "Thanh toán khi nhận hàng (COD)",
  VNPAY: "Thanh toán qua VNPAY",
  ZALOPAY: "Thanh toán qua ZaloPay",
};

function LoadingRow({ index }) {
  return (
    <div className={styles.item} key={`loading-${index}`}>
      <div className={`${styles.itemImageWrapper} ${styles.skeletonBlock}`} />
      <div className={styles.itemInfo}>
        <div className={`${styles.skeletonLine} ${styles.skeletonLinePrimary}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonLineSecondary}`} />
      </div>
      <div className={`${styles.skeletonLine} ${styles.skeletonPrice}`} />
    </div>
  );
}

export default function OrderDetailsCard({ items, paymentMethod, totalAmount, paymentSummary, isLoading = false }) {
  const paymentLabel = PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod || "Đang cập nhật";

  return (
    <div className={styles.orderDetails}>
      <h2 className={styles.title}>Chi tiết đơn hàng</h2>

      <div className={styles.itemsList}>
        {isLoading ? (
          [0, 1].map((index) => <LoadingRow key={index} index={index} />)
        ) : items.length ? (
          items.map((item) => (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemImageWrapper}>
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={styles.itemImage} src={item.image} alt={item.name} />
                ) : null}
              </div>
              <div className={styles.itemInfo}>
                <h3 className={styles.itemName}>{item.name}</h3>
                <p className={styles.itemMeta}>
                  Số lượng: {String(item.qty).padStart(2, "0")}
                  {item.variant ? ` - ${item.variant}` : ""}
                </p>
              </div>
              <div className={styles.itemPrice}>{formatVnd(item.price)}</div>
            </div>
          ))
        ) : (
          <p className={styles.emptyState}>Không tìm thấy sản phẩm trong đơn hàng.</p>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.paymentInfo}>
          <span className={styles.paymentLabel}>Hình thức thanh toán</span>
          <span className={styles.paymentValue}>{isLoading ? "Đang tải..." : paymentLabel}</span>
        </div>
        {paymentSummary?.isCod && !isLoading ? (
          <div className={styles.codSummary}>
            <div className={styles.codSummaryRow}>
              <span>Tổng giá trị đơn</span>
              <strong>{formatVnd(totalAmount)}</strong>
            </div>
            <div className={`${styles.codSummaryRow} ${styles.depositPaid}`}>
              <span>Đã thanh toán cọc</span>
              <strong>{formatVnd(paymentSummary.paidDepositAmount)}</strong>
            </div>
            <div className={styles.totalInfo}>
              <span className={styles.totalLabel}>Còn phải trả khi nhận hàng</span>
              <span className={styles.totalValue}>{formatVnd(paymentSummary.amountOutstanding)}</span>
            </div>
          </div>
        ) : (
          <div className={styles.totalInfo}>
            <span className={styles.totalLabel}>Tổng thanh toán</span>
            <span className={styles.totalValue}>{isLoading ? "Đang tải..." : formatVnd(totalAmount)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

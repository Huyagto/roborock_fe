import { VAT_RATE } from "../../../cart/utils/cartUtils";
import { formatVnd } from "../../utils/orderStatus";
import styles from "./OrderPaymentSidebar.module.css";

const PAYMENT_METHOD_LABELS = {
  COD: "Thanh toán khi nhận hàng (COD)",
};

export default function OrderPaymentSidebar({ items, paymentMethod, totalAmount, onViewReceipt }) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const tax = Math.round(subtotal * VAT_RATE);
  const total = totalAmount ?? subtotal + tax;
  const paymentLabel = PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod || "-";

  function handleViewReceipt() {
    if (onViewReceipt) {
      onViewReceipt();
      return;
    }
    if (typeof window !== "undefined") window.print();
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.summaryCard}>
        <h3 className={styles.summaryTitle}>Tóm tắt thanh toán</h3>

        <div className={styles.summaryRows}>
          <div className={styles.summaryRow}>
            <span className={styles.rowLabel}>Tạm tính</span>
            <span className={styles.rowValue}>{formatVnd(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.rowLabel}>Phí vận chuyển</span>
            <span className={styles.rowValueFree}>Miễn phí</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.rowLabel}>Thuế (VAT 10%)</span>
            <span className={styles.rowValue}>{formatVnd(tax)}</span>
          </div>
        </div>

        <div className={styles.totalRow}>
          <span className={styles.totalValue}>{formatVnd(total)}</span>
          <span className={styles.totalLabel}>Tổng thanh toán</span>
        </div>

        <div className={styles.paymentMethod}>
          <p className={styles.paymentMethodLabel}>Phương thức thanh toán</p>
          <p className={styles.paymentMethodValue}>{paymentLabel}</p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryBtn} onClick={handleViewReceipt}>
            Xem hóa đơn (PDF)
          </button>
        </div>
      </div>

      <div id="order-support" className={styles.supportCard}>
        <p>Cần hỗ trợ về đơn hàng này? Đội ngũ chuyên viên của chúng tôi luôn sẵn sàng 24/7.</p>
      </div>
    </div>
  );
}

import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useRouter } from "next/navigation";

import { formatPrice } from "../utils/cartUtils";
import styles from "./CartComponents.module.css";

export default function CartOrderSummary({ totals }) {
  const router = useRouter();
  const { subtotal, tax, total } = totals;
  const hasItems = total > 0;

  return (
    <aside className={styles.orderSummary}>
      <h3 className={styles.summaryTitle}>Tổng cộng đơn hàng</h3>

      <div className={styles.summaryBreakdown}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>Tạm tính</span>
          <span className={styles.summaryValue}>{formatPrice(subtotal)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>Phí vận chuyển</span>
          <span className={styles.summaryValue}>Miễn phí</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>Thuế (VAT 10%)</span>
          <span className={styles.summaryValue}>{formatPrice(tax)}</span>
        </div>
      </div>

      <div className={styles.summaryTotal}>
        <div className={styles.totalLabelGroup}>
          <span className={styles.totalLabel}>Tổng thanh toán</span>
          <span className={styles.totalVatNote}>Đã bao gồm VAT</span>
        </div>
        <span className={styles.totalAmount}>{formatPrice(total)}</span>
      </div>

      <button
        className={styles.checkoutBtn}
        type="button"
        disabled={!hasItems}
        onClick={() => router.push("/select-branch")}
      >
        <ArrowRight size={16} strokeWidth={2.4} />
        Tiến hành thanh toán
      </button>

      <div className={styles.trustBadges}>
        <div className={styles.trustBadgeRow}>
          <ShieldCheck size={18} strokeWidth={1.8} />
          <span>Bảo hành chính hãng 24 tháng</span>
        </div>
        <div className={styles.trustBadgeRow}>
          <Truck size={18} strokeWidth={1.8} />
          <span>Giao hàng hỏa tốc trong nội thành</span>
        </div>
      </div>
    </aside>
  );
}
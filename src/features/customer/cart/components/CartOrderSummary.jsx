import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/login/AuthContext";
import { formatPrice } from "../utils/cartUtils";
import styles from "./CartComponents.module.css";

export default function CartOrderSummary({ totals }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { subtotal, tax, total } = totals;
  const hasItems = total > 0;

  function handleCheckout() {
    if (!hasItems) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent("/select-branch")}`);
      return;
    }
    router.push("/select-branch");
  }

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
        onClick={handleCheckout}
      >
        <ArrowRight size={16} strokeWidth={2.4} />
        {isAuthenticated ? "Tiến hành thanh toán" : "Đăng nhập để thanh toán"}
      </button>

      {!isAuthenticated && hasItems ? (
        <p className={styles.checkoutHint}>
          Giỏ hàng của bạn đã được lưu trên thiết bị này.
        </p>
      ) : null}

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

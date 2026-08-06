import { useState } from "react";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useRouter } from "next/navigation";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { rememberPostLoginRedirect } from "@/features/auth/logic/domain/postLoginRedirect";
import { isCustomerUser } from "@/features/auth/logic/domain/roleAccess";
import { formatCartPrice } from "../logic/utils/cartUtils";
import styles from "../styles/CartComponents.module.css";

export default function CartOrderSummary({ totals, isLoading = false }) {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, refreshUser, user } = useAuth();
  const [isNavigating, setIsNavigating] = useState(false);
  const { subtotal, tax, total } = totals;
  const hasItems = total > 0;
  const hasCustomerSession = isAuthenticated && isCustomerUser(user);

  function redirectToCustomerLogin() {
    rememberPostLoginRedirect("/checkout", window.sessionStorage);
    router.push(`/login?redirect=${encodeURIComponent("/checkout")}`);
  }

  async function handleCheckout() {
    if (!hasItems || isLoading || authLoading || isNavigating) return;

    setIsNavigating(true);

    if (!hasCustomerSession) {
      redirectToCustomerLogin();
      return;
    }

    const verifiedUser = await refreshUser();
    if (!isCustomerUser(verifiedUser)) {
      redirectToCustomerLogin();
      return;
    }

    router.push("/checkout");
  }

  return (
    <>
      {isNavigating ? <AppRouteLoading variant="customer" fullscreen /> : null}

      <aside className={styles.orderSummary}>
        <h3 className={styles.summaryTitle}>Tổng cộng đơn hàng</h3>

        <div className={styles.summaryBreakdown}>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>Tổng </span>
            <span className={styles.summaryValue}>{isLoading ? "Đang tải..." : formatCartPrice(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>Phí vận chuyển</span>
            <span className={styles.summaryValue}>{isLoading ? "Đang tải..." : "Chưa tính"}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>Thuế (VAT 10%)</span>
            <span className={styles.summaryValue}>{isLoading ? "Đang tải..." : formatCartPrice(tax)}</span>
          </div>
        </div>

        <div className={styles.summaryTotal}>
          <div className={styles.totalLabelGroup}>
            <span className={styles.totalLabel}>Tổng thanh toán tạm tính</span>
            <span className={styles.totalVatNote}>Đã bao gồm VAT</span>
          </div>
          <span className={styles.totalAmount}>{isLoading ? "Đang tải..." : formatCartPrice(total)}</span>
        </div>

        <button
          className={styles.checkoutBtn}
          type="button"
          disabled={isLoading || authLoading || !hasItems || isNavigating}
          onClick={handleCheckout}
        >
          <ArrowRight size={16} strokeWidth={2.4} />
          {isNavigating
            ? "Đang chuyển đến thanh toán"
            : isLoading
              ? "Đang tải giỏ hàng"
              : hasCustomerSession
                ? "Tiến hành thanh toán"
                : "Đăng nhập để thanh toán"}
        </button>

        {!isLoading && !authLoading && !hasCustomerSession && hasItems ? (
          <p className={styles.checkoutHint}>
            Giỏ hàng của bạn đã được lưu trên thiết bị này.
          </p>
        ) : null}

        <div className={styles.trustBadges}>
          <div className={styles.trustBadgeRow}>
            <ShieldCheck size={18} strokeWidth={1.8} />
            <span>Bảo hành chính hãng theo từng sản phẩm</span>
          </div>
          <div className={styles.trustBadgeRow}>
            <Truck size={18} strokeWidth={1.8} />
            <span>Giao hàng hỏa tốc trong nội thành</span>
          </div>
        </div>
      </aside>
    </>
  );
}

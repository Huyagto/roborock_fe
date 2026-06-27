import { Rocket } from "lucide-react";

import styles from "../CartPage/CartPage.module.css";

export default function CartPromoBanner() {
  return (
    <div className={styles.promoBanner}>
      <div className={styles.promoInner}>
        <Rocket className={styles.promoIcon} size={24} strokeWidth={1.8} />

        <div className={styles.promoContent}>
          <h4 className={styles.promoTitle}>Nhận hàng nhanh hơn?</h4>
          <p className={styles.promoText}>
            Chọn chi nhánh gần bạn nhất để nhận hàng trong vòng 2 giờ thay vì chờ giao hàng
            tiêu chuẩn.
          </p>
          <button className={styles.promoBtn}>Chọn chi nhánh nhận hàng</button>
        </div>
      </div>
    </div>
  );
}

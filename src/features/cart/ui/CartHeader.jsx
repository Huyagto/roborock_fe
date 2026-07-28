import styles from "../styles/CartComponents.module.css";

export default function CartHeader({ itemCount, isLoading = false }) {
  return (
    <div className={styles.cartHeader}>
      <h2 id="cart-title" className={styles.cartTitle}>
        Giỏ hàng của bạn
      </h2>
      <p className={styles.cartSubtitle}>
        {isLoading
          ? "Chúng tôi đang tải lại giỏ hàng của bạn."
          : `Bạn đang có ${itemCount} sản phẩm trong giỏ hàng kỹ thuật.`}
      </p>
    </div>
  );
}


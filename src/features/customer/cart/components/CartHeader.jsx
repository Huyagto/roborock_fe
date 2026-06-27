import styles from "../CartPage/CartPage.module.css";

export default function CartHeader({ itemCount }) {
  return (
    <div className={styles.cartHeader}>
      <h2 id="cart-title" className={styles.cartTitle}>
        Giỏ hàng của bạn
      </h2>
      <p className={styles.cartSubtitle}>
        Bạn đang có {itemCount} sản phẩm trong giỏ hàng kỹ thuật.
      </p>
    </div>
  );
}

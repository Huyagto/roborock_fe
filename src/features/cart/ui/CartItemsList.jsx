import CartItem from "./CartItem";
import styles from "../styles/CartComponents.module.css";

export default function CartItemsList({ items, isLoading = false, onDecrease, onIncrease, onQuantityChange, onRemove }) {
  if (isLoading) {
    return (
      <div className={styles.itemsList}>
        <div className={styles.cartStatusCard} aria-live="polite">
          <p className={styles.cartStatusTitle}>Đang tải giỏ hàng</p>
          <p className={styles.cartStatusText}>Sản phẩm của bạn đang được đồng bộ. Vui lòng chờ trong giây lát.</p>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className={styles.itemsList}>
        <div className={styles.cartStatusCard}>
          <p className={styles.cartStatusTitle}>Giỏ hàng của bạn đang trống</p>
          <p className={styles.cartStatusText}>Hãy thêm sản phẩm để tiếp tục mua sắm.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.itemsList}>
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
          onDecrease={() => onDecrease(item.id)}
          onIncrease={() => onIncrease(item.id)}
          onQuantityChange={(quantity) => onQuantityChange(item.id, quantity)}
          onRemove={() => onRemove(item.id)}
        />
      ))}
    </div>
  );
}


import CartItem from "./CartItem";
import styles from "./CartComponents.module.css";

export default function CartItemsList({ items, onDecrease, onIncrease, onRemove }) {
  if (!items.length) {
    return (
      <div className={styles.itemsList}>
        <p>Giỏ hàng của bạn đang trống.</p>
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
          onRemove={() => onRemove(item.id)}
        />
      ))}
    </div>
  );
}


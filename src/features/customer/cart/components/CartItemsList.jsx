import CartItem from "./CartItem";
import styles from "../CartPage/CartPage.module.css";

export default function CartItemsList({ items, onDecrease, onIncrease, onRemove }) {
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

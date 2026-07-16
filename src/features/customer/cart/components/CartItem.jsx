import Image from "next/image";
import { Trash2 } from "lucide-react";

import { formatCartPrice } from "../utils/cartUtils";
import styles from "./CartComponents.module.css";

export default function CartItem({ item, onDecrease, onIncrease, onRemove }) {
  return (
    <article className={`${styles.cartItem} ${item.active ? styles.cartItemActive : ""}`}>
      <div className={styles.itemImageWrapper}>
        <Image
          src={item.image}
          alt={item.name}
          className={styles.itemImage}
          width={96}
          height={96}
        />
      </div>

      <div className={styles.itemDetails}>
        <div className={styles.itemTopRow}>
          <div className={styles.itemInfo}>
            <h3 className={styles.itemName}>{item.name}</h3>
            <p className={styles.itemSku}>SKU: {item.sku}</p>
          </div>
          <span className={styles.itemPrice}>{formatCartPrice(item.price)}</span>
        </div>

        <div className={styles.itemBottomRow}>
          <div className={styles.qtyControl}>
            <button className={styles.qtyBtn} onClick={onDecrease} aria-label="Giảm số lượng">
              -
            </button>
            <span className={styles.qtyValue}>{item.qty}</span>
            <button className={styles.qtyBtn} onClick={onIncrease} aria-label="Tăng số lượng">
              +
            </button>
          </div>

          <button className={styles.removeBtn} onClick={onRemove}>
            <Trash2 size={12} strokeWidth={2.2} />
            Gỡ bỏ
          </button>
        </div>
      </div>
    </article>
  );
}


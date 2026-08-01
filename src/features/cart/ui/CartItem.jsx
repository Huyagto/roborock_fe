import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useState } from "react";

import { formatCartPrice } from "../logic/utils/cartUtils";
import styles from "../styles/CartComponents.module.css";

export default function CartItem({ item, onDecrease, onIncrease, onQuantityChange, onRemove }) {
  const [quantityDraft, setQuantityDraft] = useState(null);
  const parsedDraft = Number(quantityDraft);
  const displayedQuantity = quantityDraft !== null && Number.isFinite(parsedDraft) && parsedDraft >= 1
    ? Math.min(99, Math.trunc(parsedDraft))
    : Number(item.qty || 1);
  const lineTotal = Number(item.price || 0) * displayedQuantity;

  function commitQuantity() {
    if (quantityDraft === null) return;
    const quantity = Math.min(99, Math.max(1, Math.trunc(Number(quantityDraft) || 1)));
    setQuantityDraft(null);
    onQuantityChange(quantity);
  }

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
          <div className={styles.itemPricing}>
            <span className={styles.itemPrice}>{formatCartPrice(item.price)} / sản phẩm</span>
            <div className={styles.itemLineTotal}>
              <span>Thành tiền</span>
              <strong>{formatCartPrice(lineTotal)}</strong>
            </div>
          </div>
        </div>

        <div className={styles.itemBottomRow}>
          <div className={styles.qtyControl}>
            <button type="button" className={styles.qtyBtn} onClick={onDecrease} aria-label="Giảm số lượng">
              -
            </button>
            <input
              className={styles.qtyValue}
              type="number"
              min="1"
              max="99"
              inputMode="numeric"
              aria-label={`Số lượng ${item.name}`}
              value={quantityDraft ?? item.qty}
              onChange={(event) => setQuantityDraft(event.target.value)}
              onBlur={commitQuantity}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
            />
            <button type="button" className={styles.qtyBtn} onClick={onIncrease} aria-label="Tăng số lượng">
              +
            </button>
          </div>

          <button type="button" className={styles.removeBtn} onClick={onRemove}>
            <Trash2 size={12} strokeWidth={2.2} />
            Gỡ bỏ
          </button>
        </div>
      </div>
    </article>
  );
}


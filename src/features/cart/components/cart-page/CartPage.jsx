"use client";

import CartHeader from "../../ui/CartHeader";
import CartItemsList from "../../ui/CartItemsList";
import CartOrderSummary from "../../ui/CartOrderSummary";
import { useCart } from "../../logic/hooks/useCart";
import styles from "../../styles/cart-page/CartPage.module.css";

export default function CartPage() {
  const { items, itemCount, totals, isLoading, changeQuantity, decreaseQuantity, increaseQuantity, removeItem } = useCart();

  return (
    <main className={styles.cartPage}>
      <div className={styles.cartLayout}>
        <section className={styles.leftColumn} aria-labelledby="cart-title">
          <CartHeader itemCount={itemCount} isLoading={isLoading} />
          <CartItemsList
            items={items}
            isLoading={isLoading}
            onDecrease={decreaseQuantity}
            onIncrease={increaseQuantity}
            onQuantityChange={changeQuantity}
            onRemove={removeItem}
          />
          {/* <CartPromoBanner /> */}
        </section>

        <CartOrderSummary totals={totals} isLoading={isLoading} />
      </div>
    </main>
  );
}

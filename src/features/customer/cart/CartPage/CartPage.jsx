"use client";

import CartHeader from "../components/CartHeader";
import CartItemsList from "../components/CartItemsList";
import CartOrderSummary from "../components/CartOrderSummary";
import CartPromoBanner from "../components/CartPromoBanner";
import { useCart } from "../hooks/useCart";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { items, itemCount, totals, isLoading, decreaseQuantity, increaseQuantity, removeItem } = useCart();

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
            onRemove={removeItem}
          />
          {/* <CartPromoBanner /> */}
        </section>

        <CartOrderSummary totals={totals} isLoading={isLoading} />
      </div>
    </main>
  );
}

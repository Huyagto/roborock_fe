"use client";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import CartHeader from "../components/CartHeader";
import CartItemsList from "../components/CartItemsList";
import CartOrderSummary from "../components/CartOrderSummary";
import CartPromoBanner from "../components/CartPromoBanner";
import { useCart } from "../hooks/useCart";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { items, itemCount, totals, decreaseQuantity, increaseQuantity, removeItem } = useCart();

  return (
    <>
      <CustomerNavbar />

      <main className={styles.cartPage}>
        <div className={styles.cartLayout}>
          <section className={styles.leftColumn} aria-labelledby="cart-title">
            <CartHeader itemCount={itemCount} />
            <CartItemsList
              items={items}
              onDecrease={decreaseQuantity}
              onIncrease={increaseQuantity}
              onRemove={removeItem}
            />
            {/* <CartPromoBanner /> */}
          </section>

          <CartOrderSummary totals={totals} />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}

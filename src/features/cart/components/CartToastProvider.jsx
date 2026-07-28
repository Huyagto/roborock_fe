"use client";

import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, ShoppingCart, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CART_ITEM_ADDED_EVENT } from "../logic/hooks/useCart";
import styles from "../styles/CartToastProvider.module.css";

export default function CartToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    function showCartToast(event) {
      window.clearTimeout(timeoutRef.current);
      setToast({
        id: `${event.detail?.id || "cart"}-${Date.now()}`,
        name: event.detail?.name || "Sản phẩm",
        image: event.detail?.image || "",
        qty: event.detail?.qty || 1,
      });
      timeoutRef.current = window.setTimeout(() => setToast(null), 3200);
    }

    window.addEventListener(CART_ITEM_ADDED_EVENT, showCartToast);
    return () => {
      window.removeEventListener(CART_ITEM_ADDED_EVENT, showCartToast);
      window.clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <>
      {children}
      <div className={styles.toastRegion} aria-live="polite" aria-atomic="true">
        {toast ? (
          <div key={toast.id} className={styles.toast}>
            <div className={styles.iconWrap}>
              <CheckCircle2 size={20} strokeWidth={2.2} />
            </div>
            {toast.image ? (
              <Image className={styles.productImage} src={toast.image} alt="" width={48} height={48} sizes="48px" aria-hidden="true" />
            ) : (
              <div className={styles.productImageFallback}>
                <ShoppingCart size={18} strokeWidth={1.8} />
              </div>
            )}
            <div className={styles.toastCopy}>
              <p className={styles.toastTitle}>Đã thêm vào giỏ hàng</p>
              <p className={styles.toastText}>
                {toast.name}
                {toast.qty > 1 ? ` × ${toast.qty}` : ""}
              </p>
              <Link href="/cart" className={styles.toastLink}>
                Xem giỏ hàng
              </Link>
            </div>
            <button className={styles.closeButton} type="button" onClick={() => setToast(null)} aria-label="Đóng thông báo">
              <X size={16} strokeWidth={2} />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

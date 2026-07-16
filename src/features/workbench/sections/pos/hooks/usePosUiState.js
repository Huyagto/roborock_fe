import { useEffect, useMemo, useState } from "react";
import { POS_CART_STORAGE_PREFIX } from "@/features/workbench/domain/workbenchPublicApi";

export default function usePosUiState({ canCreatePosSale, user }) {
  const [posCart, setPosCart] = useState([]);
  const [posCartHydrated, setPosCartHydrated] = useState(false);
  const [posSearch, setPosSearch] = useState("");
  const [posCategory, setPosCategory] = useState("all");
  const [posPage, setPosPage] = useState(1);
  const [cashReceived, setCashReceived] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [lastInvoiceOrderId, setLastInvoiceOrderId] = useState("");
  const storageKey = useMemo(
    () => `${POS_CART_STORAGE_PREFIX}:${user?.id || user?.email || "guest"}`,
    [user?.email, user?.id],
  );

  useEffect(() => {
    if (!canCreatePosSale) return undefined;
    const timer = window.setTimeout(() => {
      setPosCartHydrated(false);
      try {
        const stored = window.localStorage.getItem(storageKey);
        setPosCart(stored ? JSON.parse(stored) : []);
      } catch {
        setPosCart([]);
      } finally {
        setPosCartHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [canCreatePosSale, storageKey]);

  useEffect(() => {
    if (!canCreatePosSale || !posCartHydrated) return;
    if (posCart.length) window.localStorage.setItem(storageKey, JSON.stringify(posCart));
    else window.localStorage.removeItem(storageKey);
  }, [canCreatePosSale, posCart, posCartHydrated, storageKey]);

  return {
    posCart, setPosCart, posSearch, setPosSearch, posCategory, setPosCategory, posPage, setPosPage,
    cashReceived, setCashReceived, promoCode, setPromoCode, promoInput, setPromoInput,
    selectedProductId, setSelectedProductId, selectedOrderId, setSelectedOrderId,
    orderSearch, setOrderSearch, lastInvoiceOrderId, setLastInvoiceOrderId,
  };
}

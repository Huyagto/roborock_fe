import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/features/auth/components/AuthContext";
import { getToken } from "@/shared/api/client";
import {
  addToCart,
  clearBackendCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from "../api/cartApi";
import { getCartTotals } from "../utils/cartUtils";
import { guestCartSchema } from "../api/cartSchemas";
import { readStorage, writeStorage } from "@/shared/validation/storage";

export const CART_STORAGE_KEY = "guest_cart";
export const CART_ITEM_ADDED_EVENT = "roborock:cart-item-added";
export const CART_CHANGED_EVENT = "roborock:cart-changed";
const EMPTY_CART_ITEMS = [];
let authenticatedCartSync = null;

function readGuestCart(initialItems = EMPTY_CART_ITEMS) {
  if (typeof window === "undefined") return initialItems;
  return readStorage(window.localStorage, CART_STORAGE_KEY, guestCartSchema, initialItems);
}

function writeGuestCart(items) {
  if (typeof window !== "undefined") writeStorage(window.localStorage, CART_STORAGE_KEY, guestCartSchema, items);
}

function mapBackendCart(cart) {
  return (Array.isArray(cart?.items) ? cart.items : []).map((item) => {
    const product = item.product || {};
    const thumbnail = product.thumbnail;
    return {
      id: String(product.id || item.productId),
      image: typeof thumbnail === "string" ? thumbnail : thumbnail?.url || "",
      name: product.name || "Sản phẩm Roborock",
      sku: product.sku || "ROBOROCK",
      price: Number(product.priceOnline || 0),
      qty: Number(item.quantity || 1),
      active: product.status === "ACTIVE",
    };
  });
}

function broadcastCart(items) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CART_CHANGED_EVENT, { detail: { items } }));
}

function saveGuestCart(items) {
  writeGuestCart(items);
  broadcastCart(items);
}

function notifyItemAdded(item, quantity) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CART_ITEM_ADDED_EVENT, {
    detail: {
      id: item.id,
      name: item.name || "Sản phẩm",
      image: item.image || "",
      qty: quantity,
    },
  }));
}

async function syncAuthenticatedCart({ mergeGuest = true } = {}) {
  const token = getToken();
  if (!token) return [];
  if (authenticatedCartSync?.token === token) return authenticatedCartSync.promise;

  const sync = { token, promise: null };
  sync.promise = (async () => {
    const guestItems = mergeGuest ? readGuestCart() : [];
    if (guestItems.length) {
      for (const item of guestItems) {
        if (getToken() !== token) return [];
        await addToCart(item.id, Math.max(1, Number(item.qty) || 1));
      }
      if (getToken() === token) window.localStorage.removeItem(CART_STORAGE_KEY);
    }

    const items = mapBackendCart(await getCart());
    if (getToken() !== token) return [];
    broadcastCart(items);
    return items;
  })().finally(() => {
    if (authenticatedCartSync === sync) authenticatedCartSync = null;
  });
  authenticatedCartSync = sync;

  return sync.promise;
}

export function useCart(initialItems = EMPTY_CART_ITEMS) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const userIdentity = user?.id || user?.email || "";
  const [items, setItems] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (authLoading) {
      queueMicrotask(() => setIsReady(false));
      return;
    }
    let cancelled = false;

    if (isAuthenticated) {
      queueMicrotask(() => setIsReady(false));
      syncAuthenticatedCart({ mergeGuest: true })
        .then((nextItems) => {
          if (!cancelled) {
            setItems(nextItems);
            setIsReady(true);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setItems([]);
            setIsReady(true);
          }
        });
    } else {
      const guestItems = readGuestCart(initialItems);
      queueMicrotask(() => {
        if (!cancelled) {
          setItems(guestItems);
          setIsReady(true);
        }
      });
    }

    return () => { cancelled = true; };
  }, [authLoading, initialItems, isAuthenticated, userIdentity]);

  useEffect(() => {
    function syncCart(event) {
      const nextItems = event.detail?.items;
      if (Array.isArray(nextItems)) setItems(nextItems);
    }

    function syncStoredCart(event) {
      if (!isAuthenticated && event.key === CART_STORAGE_KEY) setItems(readGuestCart(initialItems));
    }

    function handleLogin() {
      setItems([]);
      setIsReady(false);
      syncAuthenticatedCart({ mergeGuest: true })
        .then((nextItems) => {
          setItems(nextItems);
          setIsReady(true);
        })
        .catch(() => {
          setItems([]);
          setIsReady(true);
        });
    }

    function handleLogout() {
      window.localStorage.removeItem(CART_STORAGE_KEY);
      setItems([]);
      setIsReady(true);
      broadcastCart([]);
    }

    window.addEventListener(CART_CHANGED_EVENT, syncCart);
    window.addEventListener("storage", syncStoredCart);
    window.addEventListener("auth:login", handleLogin);
    window.addEventListener("auth:logout", handleLogout);
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, syncCart);
      window.removeEventListener("storage", syncStoredCart);
      window.removeEventListener("auth:login", handleLogin);
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, [initialItems, isAuthenticated]);

  async function addItem(nextItem) {
    if (!nextItem?.id) return;
    const quantity = Math.max(1, Number(nextItem.qty) || 1);

    if (isAuthenticated) {
      const nextItems = mapBackendCart(await addToCart(nextItem.id, quantity));
      setItems(nextItems);
      broadcastCart(nextItems);
      notifyItemAdded(nextItem, quantity);
      return;
    }

    const existingItem = items.find((item) => String(item.id) === String(nextItem.id));
    const nextItems = existingItem
      ? items.map((item) => String(item.id) === String(nextItem.id) ? { ...item, qty: item.qty + quantity } : item)
      : [...items, { ...nextItem, id: String(nextItem.id), qty: quantity, active: nextItem.active ?? true }];
    setItems(nextItems);
    saveGuestCart(nextItems);
    notifyItemAdded(nextItem, quantity);
  }

  async function changeQuantity(id, quantity) {
    if (isAuthenticated) {
      const nextItems = mapBackendCart(await updateCartItem(id, quantity));
      setItems(nextItems);
      broadcastCart(nextItems);
      return;
    }
    const nextItems = items.map((item) => String(item.id) === String(id) ? { ...item, qty: quantity } : item);
    setItems(nextItems);
    saveGuestCart(nextItems);
  }

  function increaseQuantity(id) {
    const item = items.find((entry) => String(entry.id) === String(id));
    if (item) return changeQuantity(id, item.qty + 1);
  }

  function decreaseQuantity(id) {
    const item = items.find((entry) => String(entry.id) === String(id));
    if (item) return changeQuantity(id, Math.max(1, item.qty - 1));
  }

  async function removeItem(id) {
    if (isAuthenticated) {
      const nextItems = mapBackendCart(await removeFromCart(id));
      setItems(nextItems);
      broadcastCart(nextItems);
      return;
    }
    const nextItems = items.filter((item) => String(item.id) !== String(id));
    setItems(nextItems);
    saveGuestCart(nextItems);
  }

  async function clearCart() {
    setItems([]);
    broadcastCart([]);
    if (isAuthenticated) {
      await clearBackendCart();
    } else {
      saveGuestCart([]);
    }
  }

  const totals = useMemo(() => getCartTotals(items), [items]);

  return {
    items,
    itemCount: items.length,
    totals,
    isReady,
    isLoading: authLoading || !isReady,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  };
}

import { useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/features/auth/ui/AuthContext";
import { isCustomerUser } from "@/features/auth/logic/domain/roleAccess";
import { getToken } from "@/shared/api/client";
import {
  addToCart,
  clearBackendCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from "../api/cartGateway";
import { getCartTotals } from "../utils/cartUtils";
import {
  CART_CHANGED_EVENT,
  CART_STORAGE_KEY,
  broadcastCart,
  notifyItemAdded,
  readGuestCart,
  saveGuestCart,
} from "../utils/cartClientStorage";
import {
  addGuestCartItem,
  mapBackendCart,
  normalizeCartQuantity,
  replaceCartItemQuantity,
} from "../utils/cartItemState";

export {
  CART_CHANGED_EVENT,
  CART_ITEM_ADDED_EVENT,
  CART_STORAGE_KEY,
} from "../utils/cartClientStorage";

const EMPTY_CART_ITEMS = [];
let authenticatedCartSync = null;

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
  const hasCustomerSession = isAuthenticated && isCustomerUser(user);
  const userIdentity = user?.id || user?.email || "";
  const [items, setItems] = useState([]);
  const [isReady, setIsReady] = useState(false);
  const itemsRef = useRef(items);
  const quantityTimersRef = useRef(new Map());
  const quantityVersionsRef = useRef(new Map());
  const quantityRequestChainsRef = useRef(new Map());

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => () => {
    quantityTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    quantityTimersRef.current.clear();
  }, []);

  useEffect(() => {
    if (authLoading) {
      queueMicrotask(() => setIsReady(false));
      return;
    }
    let cancelled = false;

    if (hasCustomerSession) {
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
  }, [authLoading, hasCustomerSession, initialItems, userIdentity]);

  useEffect(() => {
    function syncCart(event) {
      const nextItems = event.detail?.items;
      if (Array.isArray(nextItems)) setItems(nextItems);
    }

    function syncStoredCart(event) {
      if (!hasCustomerSession && event.key === CART_STORAGE_KEY) setItems(readGuestCart(initialItems));
    }

    function handleLogin() {
      setItems([]);
      setIsReady(false);
      if (!hasCustomerSession) return;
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
  }, [hasCustomerSession, initialItems]);

  async function addItem(nextItem) {
    if (!nextItem?.id) return;
    const quantity = Math.max(1, Number(nextItem.qty) || 1);

    if (hasCustomerSession) {
      const nextItems = mapBackendCart(await addToCart(nextItem.id, quantity));
      setItems(nextItems);
      broadcastCart(nextItems);
      notifyItemAdded(nextItem, quantity);
      return;
    }

    const nextItems = addGuestCartItem(items, nextItem, quantity);
    setItems(nextItems);
    saveGuestCart(nextItems);
    notifyItemAdded(nextItem, quantity);
  }

  function changeQuantity(id, quantity) {
    const key = String(id);
    const nextQuantity = normalizeCartQuantity(quantity);
    const nextItems = replaceCartItemQuantity(
      itemsRef.current,
      key,
      nextQuantity,
    );

    itemsRef.current = nextItems;
    setItems(nextItems);
    if (!hasCustomerSession) {
      saveGuestCart(nextItems);
      return;
    }

    broadcastCart(nextItems);
    const version = (quantityVersionsRef.current.get(key) || 0) + 1;
    quantityVersionsRef.current.set(key, version);
    window.clearTimeout(quantityTimersRef.current.get(key));

    const timer = window.setTimeout(() => {
      quantityTimersRef.current.delete(key);
      const previousRequest = quantityRequestChainsRef.current.get(key) || Promise.resolve();
      const request = previousRequest
        .catch(() => undefined)
        .then(() => updateCartItem(id, nextQuantity))
        .then((cart) => {
          if (quantityVersionsRef.current.get(key) !== version) return;
          const syncedItems = mapBackendCart(cart);
          itemsRef.current = syncedItems;
          setItems(syncedItems);
          broadcastCart(syncedItems);
        })
        .catch(async () => {
          if (quantityVersionsRef.current.get(key) !== version) return;
          try {
            const syncedItems = mapBackendCart(await getCart());
            itemsRef.current = syncedItems;
            setItems(syncedItems);
            broadcastCart(syncedItems);
          } catch {
            // Keep the optimistic quantity when the cart cannot be refreshed.
          }
        })
        .finally(() => {
          if (quantityRequestChainsRef.current.get(key) === request) {
            quantityRequestChainsRef.current.delete(key);
          }
        });

      quantityRequestChainsRef.current.set(key, request);
    }, 250);

    quantityTimersRef.current.set(key, timer);
  }

  function increaseQuantity(id) {
    const item = itemsRef.current.find((entry) => String(entry.id) === String(id));
    if (item) return changeQuantity(id, item.qty + 1);
  }

  function decreaseQuantity(id) {
    const item = itemsRef.current.find((entry) => String(entry.id) === String(id));
    if (item) return changeQuantity(id, Math.max(1, item.qty - 1));
  }

  async function removeItem(id) {
    if (hasCustomerSession) {
      const nextItems = mapBackendCart(await removeFromCart(id));
      setItems(nextItems);
      broadcastCart(nextItems);
      return;
    }
    const nextItems = items.filter((item) => String(item.id) !== String(id));
    setItems(nextItems);
    saveGuestCart(nextItems);
  }

  async function clearCart({ keepItemsVisible = false } = {}) {
    if (!keepItemsVisible) {
      setItems([]);
      broadcastCart([]);
    }
    if (hasCustomerSession) {
      await clearBackendCart();
    } else if (keepItemsVisible) {
      window.localStorage.removeItem(CART_STORAGE_KEY);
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
    changeQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  };
}

export const CHECKOUT_PAYMENT_SESSION_KEY = "checkout:payment-attempt";

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  return window.sessionStorage;
}

export function rememberCheckoutPaymentAttempt(value, storage) {
  const target = resolveStorage(storage);
  if (!target || !value?.attemptId) return;
  target.setItem(CHECKOUT_PAYMENT_SESSION_KEY, JSON.stringify({
    attemptId: String(value.attemptId),
    provider: String(value.provider || ""),
    checkout:
      value.checkout && typeof value.checkout === "object"
        ? value.checkout
        : null,
  }));
}

export function readCheckoutPaymentAttempt(storage) {
  const target = resolveStorage(storage);
  if (!target) return null;
  try {
    const value = JSON.parse(
      target.getItem(CHECKOUT_PAYMENT_SESSION_KEY) || "null",
    );
    if (!value?.attemptId) return null;
    return {
      attemptId: String(value.attemptId),
      provider: String(value.provider || ""),
      checkout:
        value.checkout && typeof value.checkout === "object"
          ? value.checkout
          : null,
    };
  } catch {
    return null;
  }
}

export function clearCheckoutPaymentAttempt(storage) {
  resolveStorage(storage)?.removeItem(CHECKOUT_PAYMENT_SESSION_KEY);
}
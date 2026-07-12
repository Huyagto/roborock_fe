import { apiResource } from "@/shared/api/resource";
import { cartMutationSchema } from "./cartSchemas";

const CART_PATH = "/cart";

export function getCart() {
  return apiResource.get(CART_PATH);
}

export function addToCart(productId, quantity) {
  return apiResource.post(`${CART_PATH}/items`, { productId: Number(productId), quantity }, { requestSchema: cartMutationSchema });
}

export function updateCartItem(productId, quantity) {
  return apiResource.patch(`${CART_PATH}/items`, { productId: Number(productId), quantity }, { requestSchema: cartMutationSchema });
}

export function removeFromCart(productId) {
  return apiResource.delete(`${CART_PATH}/items/${productId}`);
}

export function clearBackendCart() {
  return apiResource.delete(CART_PATH);
}

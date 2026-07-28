import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { CART_OPERATION_IDS } from "./cartOperationIds";
import { cartMutationSchema } from "./cartSchemas";

export function getCart() {
  return apiResource.get(buildApiOperationPath(CART_OPERATION_IDS.get));
}

export function addToCart(productId, quantity) {
  return apiResource.post(
    buildApiOperationPath(CART_OPERATION_IDS.addItem),
    { productId: Number(productId), quantity },
    { requestSchema: cartMutationSchema },
  );
}

export function updateCartItem(productId, quantity) {
  return apiResource.patch(
    buildApiOperationPath(CART_OPERATION_IDS.updateItem),
    { productId: Number(productId), quantity },
    { requestSchema: cartMutationSchema },
  );
}

export function removeFromCart(productId) {
  return apiResource.delete(
    buildApiOperationPath(CART_OPERATION_IDS.removeItem, { productId }),
  );
}

export function clearBackendCart() {
  return apiResource.delete(buildApiOperationPath(CART_OPERATION_IDS.clear));
}

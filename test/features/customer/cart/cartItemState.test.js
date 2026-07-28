import assert from "node:assert/strict";
import test from "node:test";
import {
  addGuestCartItem,
  mapBackendCart,
  normalizeCartQuantity,
  replaceCartItemQuantity,
} from "../../../../src/features/customer/cart/utils/cartItemState.js";

test("backend cart mapping normalizes product data and active status", () => {
  const items = mapBackendCart({
    items: [{
      productId: 3,
      quantity: "2",
      product: {
        id: 3,
        name: "S8",
        sku: "S8-ULTRA",
        priceOnline: "12000000",
        status: "ACTIVE",
        thumbnail: { url: "/s8.png" },
      },
    }],
  });

  assert.deepEqual(items, [{
    id: "3",
    image: "/s8.png",
    name: "S8",
    sku: "S8-ULTRA",
    price: 12000000,
    qty: 2,
    active: true,
  }]);
});

test("guest cart additions merge stable ids and quantities stay bounded", () => {
  const merged = addGuestCartItem(
    [{ id: "3", name: "S8", qty: 1, active: true }],
    { id: 3, name: "S8" },
    2,
  );

  assert.deepEqual(merged, [{ id: "3", name: "S8", qty: 3, active: true }]);
  assert.equal(normalizeCartQuantity(0), 1);
  assert.equal(normalizeCartQuantity(120), 99);
  assert.deepEqual(
    replaceCartItemQuantity(merged, 3, 5),
    [{ id: "3", name: "S8", qty: 5, active: true }],
  );
});

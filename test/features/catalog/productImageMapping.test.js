import assert from "node:assert/strict";
import test from "node:test";
import { getProductImages } from "../../../src/features/catalog/logic/model/productImageMapping.js";

test("catalog card keeps the explicit primary image for its product", () => {
  const images = getProductImages({
    name: "Roborock Q10 PF+",
    images: [
      {
        imageUrl: "/gallery/lifestyle-shared.jpg",
        role: "DETAIL",
        sortOrder: 0,
      },
      {
        imageUrl: "/products/q10-pf-plus.jpg",
        role: "THUMBNAIL",
        isPrimary: true,
        sortOrder: 10,
      },
    ],
  });

  assert.equal(images[0].url, "/products/q10-pf-plus.jpg");
});

test("catalog image fallbacks are deterministic", () => {
  const images = getProductImages({
    name: "Roborock Q10 VF",
    images: [
      {
        imageUrl: "/products/tiny-thumb.jpg",
        role: "THUMBNAIL",
        width: 120,
        height: 120,
      },
      {
        imageUrl: "/products/q10-vf-thumb.jpg",
        role: "THUMBNAIL",
        width: 800,
        height: 800,
      },
      {
        imageUrl: "/products/q10-vf-gallery.jpg",
        role: "DETAIL",
      },
    ],
  });

  assert.deepEqual(
    images.map((image) => image.url),
    [
      "/products/q10-vf-thumb.jpg",
      "/products/q10-vf-gallery.jpg",
      "/products/tiny-thumb.jpg",
    ],
  );
  assert.deepEqual(
    getProductImages({ name: "Fallback" }, "/products/fallback.jpg"),
    [{ url: "/products/fallback.jpg", alt: "Fallback" }],
  );
});

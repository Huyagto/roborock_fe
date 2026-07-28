import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFallbackHotspots,
  getSectionProductSlug,
  resolveSectionProducts,
  wrapIndex,
} from "../../../../src/features/customer/home/logic/shopTheLookUtils.js";

test("section product mapping ignores stale CMS links and keeps catalog routes", () => {
  const products = [{
    slug: "s8-ultra",
    name: "S8 Ultra",
    href: "/products/s8-ultra",
    image: "/s8.png",
    price: "12.000.000 đ",
    colors: ["#111"],
  }];
  const section = {
    items: [
      { id: "live", href: "https://example.com/products/s8-ultra?source=home", title: "S8" },
      { id: "stale", href: "/products/removed-model" },
    ],
  };

  assert.equal(getSectionProductSlug(section.items[0]), "s8-ultra");
  assert.deepEqual(resolveSectionProducts(products, section), [{
    id: "live",
    sliderIndex: 0,
    slug: "s8-ultra",
    name: "S8",
    vendor: "Roborock Vietnam",
    price: "12.000.000 đ",
    badge: "",
    href: "/products/s8-ultra",
    image: "/s8.png",
    thumb: "/s8.png",
    colors: ["#111"],
    x: "50%",
    y: "85%",
  }]);
});

test("hotspots and carousel indexes remain bounded", () => {
  const hotspots = buildFallbackHotspots([{ id: "a" }, { id: "b" }, { id: "c" }]);

  assert.deepEqual(hotspots, [
    { id: "a", sliderIndex: 0, x: "48%", y: "85%" },
    { id: "b", sliderIndex: 1, x: "68%", y: "90%" },
  ]);
  assert.equal(wrapIndex(-1, 3), 2);
  assert.equal(wrapIndex(4, 3), 1);
  assert.equal(wrapIndex(1, 0), 0);
});

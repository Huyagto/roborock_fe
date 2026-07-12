"use client";

import { useCallback, useState } from "react";

import MegaMenuProductCard from "./MegaMenuProductCard";

export default function MegaMenuProductGrid({ products, itemVariants, onClick, reduceMotion }) {
  const [readyProductIds, setReadyProductIds] = useState(
    () => new Set(products.filter((product) => !product.image).map((product) => product.id)),
  );
  const allMediaReady = readyProductIds.size >= products.length;

  const handleMediaReady = useCallback((productId) => {
    setReadyProductIds((currentIds) => {
      if (currentIds.has(productId)) return currentIds;

      const nextIds = new Set(currentIds);
      nextIds.add(productId);
      return nextIds;
    });
  }, []);

  return products.map((product) => (
    <MegaMenuProductCard
      key={`${product.id}:${product.image || "no-image"}`}
      product={product}
      itemVariants={itemVariants}
      reduceMotion={reduceMotion}
      reveal={allMediaReady}
      onMediaReady={handleMediaReady}
      onClick={onClick}
    />
  ));
}

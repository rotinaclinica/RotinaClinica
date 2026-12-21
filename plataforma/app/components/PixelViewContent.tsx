"use client";

import { useEffect } from "react";
import { trackPixel } from "@/lib/fbq";

export default function PixelViewContent({
  name,
  productId,
  valueCents,
}: {
  name?: string;
  productId?: string;
  valueCents?: number;
}) {
  useEffect(
    () =>
      trackPixel("ViewContent", {
        ...(name ? { content_name: name } : {}),
        ...(productId ? { content_type: "product", content_ids: [productId] } : {}),
        ...(valueCents !== undefined ? { value: valueCents / 100, currency: "BRL" } : {}),
      }),
    [name, productId, valueCents],
  );

  return null;
}

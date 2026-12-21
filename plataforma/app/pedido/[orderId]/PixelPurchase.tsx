"use client";

import { useEffect } from "react";
import { trackPixel } from "@/lib/fbq";

export default function PixelPurchase({
  orderId,
  valueCents,
  currency,
}: {
  orderId: string;
  valueCents: number;
  currency: string;
}) {
  useEffect(() => {
    const key = `fbq_purchase_${orderId}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      return; // storage bloqueado: o servidor já envia a compra
    }
    // Mesmo event ID do envio pelo servidor (lib/meta/capi.ts): a Meta conta uma vez só
    return trackPixel(
      "Purchase",
      { value: valueCents / 100, currency },
      { eventID: `purchase_${orderId}`, onSent: () => sessionStorage.setItem(key, "1") },
    );
  }, [orderId, valueCents, currency]);

  return null;
}

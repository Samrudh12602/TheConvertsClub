"use client";

import { useEffect } from "react";
import { once, pixel } from "@/lib/meta-pixel";

/** Checkout page opened: the student is starting to pay for this pack. */
export function PixelInitiateCheckout({ name, valueRupees }: { name: string; valueRupees: number }) {
  useEffect(() => { pixel("InitiateCheckout", { value: valueRupees, currency: "INR", content_name: name }); }, [name, valueRupees]);
  return null;
}

/**
 * Rendered only by the payment page after the server has read the order as PAID, i.e. Razorpay's payment was verified on our side.
 * Once per order: remembered in this browser, so a refresh or the back button cannot count it again. The order id is also sent as the event id.
 */
export function PixelPurchase({ orderId, name, valueRupees }: { orderId: string; name: string; valueRupees: number }) {
  useEffect(() => { once(`purchase_${orderId}`, () => pixel("Purchase", { value: valueRupees, currency: "INR", content_name: name }, `purchase_${orderId}`)); }, [orderId, name, valueRupees]);
  return null;
}

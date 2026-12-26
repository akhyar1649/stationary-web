import type { Order } from "@/lib/types";

export function paymentAmounts(order: Pick<Order, "payments" | "refunds">) {
  const received = (order.payments ?? []).reduce((sum, payment) => sum + payment.amount, 0);
  const refunded = order.refunds.reduce((sum, refund) => sum + refund.amount, 0);
  return { received, refunded, refundable: Math.max(0, received - refunded) };
}

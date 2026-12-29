export const FREE_DELIVERY_THRESHOLD_PKR = 3000;
export const STANDARD_DELIVERY_FEE_PKR = 250;

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function calculateDeliveryFee(subtotalAfterDiscount: number): number {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : STANDARD_DELIVERY_FEE_PKR;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export const SKIN_TYPES = ["Oily", "Dry", "Combination", "Normal", "Sensitive"] as const;
export type SkinType = (typeof SKIN_TYPES)[number];

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

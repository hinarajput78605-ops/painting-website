"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Tag,
  Truck,
  ShieldCheck,
  CreditCard,
  Landmark,
  Banknote,
  Plus,
  Minus,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { calculateDeliveryFee, formatPKR } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

export default function CheckoutPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart, clearCart, user, showToast } =
    useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Bank Transfer" | "Online Payment">(
    "COD"
  );

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<{
    order_number: string;
    total_pkr: number;
    payment_method: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.full_name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
      setAddress((prev) => prev || user.default_address);
      setCity((prev) => prev || user.default_city);
      setPostalCode((prev) => prev || user.default_postal_code);
    }
  }, [user]);

  const discountAmount = appliedCoupon ? Math.min(cartSubtotal, appliedCoupon.discount) : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discountAmount);
  const deliveryFee = calculateDeliveryFee(afterDiscount);
  const finalTotal = afterDiscount + deliveryFee;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    const res = await fetch(
      `/api/coupons?code=${encodeURIComponent(couponInput.trim())}&subtotal=${cartSubtotal}`
    );
    const data = await res.json();
    if (res.ok && data.valid) {
      setAppliedCoupon({ code: data.coupon.code, discount: data.discountAmount });
      showToast(`Coupon ${data.coupon.code} applied!`);
    } else {
      setAppliedCoupon(null);
      setCouponError(data.error || "Invalid coupon code.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (cart.length === 0) {
      setFormError("Your bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: fullName,
          phone,
          email,
          address,
          city,
          postal_code: postalCode,
          order_notes: notes,
          payment_method: paymentMethod,
          coupon_code: appliedCoupon?.code || "",
          items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to place order.");
        return;
      }

      trackEvent("Purchase", {
        value: data.order.total_pkr,
        currency: "PKR",
        transaction_id: data.order.order_number,
      });

      setCompletedOrder(data.order);
      clearCart();
    } catch {
      setFormError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E7DFD4] shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#8FA893]/20 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9 text-[#637A67]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
            Order Confirmed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E]">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-[#6E665E]">
            We&apos;ve received your order and sent a confirmation to your email.
          </p>

          <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E7DFD4] text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6E665E]">Order Number</span>
              <span className="font-semibold text-[#23201E]">{completedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E665E]">Payment Method</span>
              <span className="font-medium text-[#23201E]">{completedOrder.payment_method}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E7DFD4]">
              <span className="font-semibold text-[#23201E]">Total</span>
              <span className="font-semibold text-[#637A67]">
                {formatPKR(completedOrder.total_pkr)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(completedOrder.order_number)}`}
              className="px-6 py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-full border border-[#D8CEC1] text-sm font-medium text-[#23201E] hover:bg-[#F2ECE4]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
          Secure Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#23201E] mt-1">
          Complete Your Ritual
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E7DFD4] text-center">
          <h2 className="font-serif text-2xl text-[#23201E]">Your shopping bag is empty</h2>
          <p className="text-sm text-[#6E665E] mt-2 mb-6">
            Add your favorite skincare essentials before checking out.
          </p>
          <Link
            href="/shop"
            className="inline-block px-7 py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium"
          >
            Browse Skincare
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Shipping & Payment Form */}
          <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DFD4] space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#23201E]">
                Delivery Details
              </h2>

              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">
                  Complete Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Apartment #, Street, Sector/Block"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lahore / Karachi / Islamabad"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E665E] mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="54660"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">
                  Order Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or gift note..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>
            </div>

            {/* Payment Options */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DFD4] space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#23201E]">
                Payment Method
              </h2>

              <div className="space-y-3">
                {[
                  {
                    id: "COD" as const,
                    title: "Cash on Delivery (COD)",
                    desc: "Pay in cash when your parcel arrives at your doorstep.",
                    icon: Banknote,
                  },
                  {
                    id: "Bank Transfer" as const,
                    title: "Bank Transfer (IBFT)",
                    desc: "Transfer directly to Meezan Bank (Solène Botanicals • IBAN PK36MEZN0002810104567890).",
                    icon: Landmark,
                  },
                  {
                    id: "Online Payment" as const,
                    title: "Online Payment (Card / Wallet)",
                    desc: "Instant secure checkout via Visa, Mastercard, or local wallet.",
                    icon: CreditCard,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition-all ${
                        active
                          ? "border-[#637A67] bg-[#F2ECE4]/50"
                          : "border-[#E7DFD4] hover:border-[#C8A96A]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={active}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-1 accent-[#637A67]"
                      />
                      <Icon className="w-5 h-5 text-[#637A67] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#23201E]">{opt.title}</p>
                        <p className="text-xs text-[#6E665E] mt-0.5">{opt.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-semibold hover:bg-[#637A67] transition-colors disabled:opacity-60 shadow-sm"
            >
              {submitting ? "Placing Your Order..." : `Place Order • ${formatPKR(finalTotal)}`}
            </button>
          </form>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-white rounded-3xl p-6 sm:p-7 border border-[#E7DFD4] space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#23201E]">
                Order Summary
              </h2>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const unit = item.discount_price_pkr ?? item.price_pkr;
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 p-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E7DFD4]/60"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover bg-[#F2ECE4] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-medium text-[#23201E] truncate">
                            {item.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="text-[#6E665E] hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E7DFD4] rounded-full bg-white">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 px-2"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs px-1.5 font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 px-2"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">
                            {formatPKR(unit * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Coupon */}
              <form onSubmit={handleApplyCoupon} className="pt-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-[#6E665E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Discount code (e.g. WELCOME10)"
                      className="w-full pl-10 pr-3 py-2.5 rounded-full bg-[#FAF8F5] border border-[#E7DFD4] text-xs focus:outline-none focus:border-[#8FA893]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#F2ECE4] text-[#23201E] text-xs font-semibold hover:bg-[#E7DFD4]"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-rose-600 mt-1.5">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-[#637A67] mt-1.5 font-medium">
                    ✓ {appliedCoupon.code} applied (-{formatPKR(discountAmount)})
                  </p>
                )}
              </form>

              {/* Totals */}
              <div className="pt-4 border-t border-[#E7DFD4] space-y-2.5 text-sm">
                <div className="flex justify-between text-[#6E665E]">
                  <span>Subtotal</span>
                  <span className="text-[#23201E] font-medium">{formatPKR(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#637A67]">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatPKR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6E665E]">
                  <span>Delivery</span>
                  <span className="text-[#637A67] font-medium">
                    {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-[#23201E] pt-3 border-t border-[#E7DFD4]">
                  <span>Total (PKR)</span>
                  <span>{formatPKR(finalTotal)}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center gap-4 text-[11px] text-[#6E665E]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#637A67]" /> Secure Checkout
                </span>
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#637A67]" /> Fast Dispatch
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Package, Truck, CheckCircle2, Clock } from "lucide-react";
import { formatPKR } from "@/lib/format";

interface TrackedOrder {
  order_number: string;
  customer_name: string;
  city: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  subtotal_pkr: number;
  discount_pkr: number;
  delivery_fee_pkr: number;
  total_pkr: number;
  created_at: string;
  items: Array<{
    id: number;
    product_name: string;
    quantity: number;
    line_total_pkr: number;
  }>;
}

const STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("orderNumber") || "");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLookup = async (num: string, ct: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ orderNumber: num.trim() });
      if (ct.trim()) params.set("contact", ct.trim());
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("orderNumber");
    if (q) {
      setOrderNumber(q);
      performLookup(q, "");
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, contact);
  };

  const activeIdx = order ? STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
          Real-Time Updates
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23201E] mt-1">
          Track Your Order
        </h1>
        <p className="text-sm text-[#6E665E] mt-2">
          Enter your order number (e.g. <span className="font-medium">SLN-2026-1002</span>) to view
          live dispatch progress.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DFD4] shadow-2xs space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#6E665E] mb-1">
              Order Number *
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="SLN-2026-1002"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E665E] mb-1">
              Email or Phone (Optional)
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="ayesha@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#637A67] transition-colors"
        >
          <Search className="w-4 h-4" />
          {loading ? "Checking..." : "Track Order"}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#E7DFD4] space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7DFD4]">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#23201E]">
                {order.order_number}
              </h2>
              <p className="text-xs text-[#6E665E]">
                {order.customer_name} • {order.city} • {order.payment_method}
              </p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-[#F6E6E8] text-xs font-semibold text-[#23201E]">
              {order.order_status}
            </span>
          </div>

          {order.order_status === "Cancelled" ? (
            <div className="p-4 rounded-2xl bg-rose-50 text-rose-700 text-sm text-center">
              This order has been cancelled. Contact our support team if you need assistance.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STEPS.map((step, i) => {
                const done = i <= activeIdx;
                return (
                  <div key={step} className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 ${
                        done
                          ? "bg-[#637A67] text-white"
                          : "bg-[#F2ECE4] text-[#6E665E]"
                      }`}
                    >
                      {i === 4 ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : i === 3 ? (
                        <Truck className="w-4 h-4" />
                      ) : i === 0 ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <Package className="w-4 h-4" />
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-medium ${
                        done ? "text-[#23201E]" : "text-[#6E665E]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-[#E7DFD4] space-y-2 text-sm">
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between text-[#6E665E]">
                <span>
                  {it.product_name} × {it.quantity}
                </span>
                <span className="text-[#23201E] font-medium">
                  {formatPKR(it.line_total_pkr)}
                </span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-[#23201E] pt-3 border-t border-[#F2ECE4]">
              <span>Order Total</span>
              <span>{formatPKR(order.total_pkr)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}

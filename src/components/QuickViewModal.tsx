"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Star, ShoppingBag, Check } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPKR } from "@/lib/format";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [qty, setQty] = useState(1);

  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const activePrice = p.discount_price_pkr ?? p.price_pkr;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#23201E]/50 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative z-10 bg-[#FAF8F5] rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#E7DFD4] grid grid-cols-1 md:grid-cols-2 animate-fade-up">
        <button
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-[#23201E] shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-[#F2ECE4] aspect-square md:aspect-auto">
          <img
            src={p.images[0] || "/images/prod-serum.svg"}
            alt={p.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#C8A96A] mb-2">
              <Star className="w-3.5 h-3.5 fill-[#C8A96A]" />
              <span className="font-semibold text-[#23201E]">{p.rating_avg.toFixed(1)}</span>
              <span className="text-[#6E665E]">({p.review_count} reviews)</span>
            </div>

            <h3 className="text-2xl font-serif font-semibold text-[#23201E] leading-tight">
              {p.name}
            </h3>
            <p className="text-xs text-[#6E665E] mt-1">{p.size_label}</p>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-xl font-semibold text-[#23201E]">
                {formatPKR(activePrice)}
              </span>
              {p.discount_price_pkr && (
                <span className="text-sm text-[#6E665E] line-through">
                  {formatPKR(p.price_pkr)}
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-[#6E665E] leading-relaxed">{p.short_description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.skin_types.map((st) => (
                <span
                  key={st}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[#F2ECE4] text-[#23201E]"
                >
                  {st} Skin
                </span>
              ))}
            </div>

            <ul className="mt-4 space-y-1.5">
              {p.benefits.slice(0, 3).map((b, idx) => (
                <li key={idx} className="text-xs text-[#23201E] flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#637A67] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E7DFD4] space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E7DFD4] rounded-full bg-white px-2 py-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-2 py-1 text-sm font-medium"
                >
                  -
                </button>
                <span className="px-3 text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="px-2 py-1 text-sm font-medium"
                >
                  +
                </button>
              </div>
              <button
                disabled={p.stock_qty <= 0}
                onClick={() => {
                  addToCart(p, qty, true);
                  setQuickViewProduct(null);
                  setQty(1);
                }}
                className="flex-1 py-3 px-5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3A3532] disabled:opacity-50 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {p.stock_qty > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
            </div>
            <Link
              href={`/product/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-medium text-[#637A67] hover:underline"
            >
              View Full Product Details & Ingredients →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

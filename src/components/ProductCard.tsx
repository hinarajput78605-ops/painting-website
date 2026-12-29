"use client";

import React from "react";
import Link from "next/link";
import { Star, ShoppingBag, Eye } from "lucide-react";
import type { Product } from "@/lib/db";
import { formatPKR } from "@/lib/format";
import { useStore } from "./StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, setQuickViewProduct } = useStore();
  const activePrice = product.discount_price_pkr ?? product.price_pkr;
  const discountPct =
    product.discount_price_pkr && product.price_pkr > product.discount_price_pkr
      ? Math.round(((product.price_pkr - product.discount_price_pkr) / product.price_pkr) * 100)
      : 0;

  return (
    <div className="group bg-white rounded-3xl border border-[#E7DFD4]/80 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-[#F2ECE4] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0] || "/images/prod-serum.svg"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#F6E6E8] text-[#23201E] text-[11px] font-semibold tracking-wide">
              -{discountPct}%
            </span>
          )}
          {product.is_bestseller && (
            <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/95 text-[#637A67] text-[10px] font-semibold uppercase tracking-wider border border-[#8FA893]/30">
              Bestseller
            </span>
          )}
        </div>

        {/* Quick View Hover Button */}
        <button
          onClick={() => setQuickViewProduct(product)}
          aria-label={`Quick view ${product.name}`}
          className="absolute top-3 right-3 p-2.5 rounded-full bg-white/90 text-[#23201E] opacity-90 md:opacity-0 md:group-hover:opacity-100 hover:bg-white shadow-sm transition-all duration-200"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1 text-xs">
              <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" />
              <span className="font-medium text-[#23201E]">{product.rating_avg.toFixed(1)}</span>
              <span className="text-[#6E665E]">({product.review_count})</span>
            </div>
            <span className="text-[11px] text-[#6E665E]">{product.size_label}</span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="block font-serif text-lg sm:text-xl font-semibold text-[#23201E] hover:text-[#637A67] transition-colors leading-snug line-clamp-1"
          >
            {product.name}
          </Link>

          <p className="mt-1 text-xs text-[#6E665E] line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F2ECE4] flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-[#23201E]">
              {formatPKR(activePrice)}
            </span>
            {product.discount_price_pkr && (
              <span className="text-xs text-[#6E665E] line-through">
                {formatPKR(product.price_pkr)}
              </span>
            )}
          </div>

          <button
            disabled={product.stock_qty <= 0}
            onClick={() => addToCart(product, 1, true)}
            className="px-3.5 py-2 rounded-full bg-[#23201E] text-[#FAF8F5] text-xs font-medium flex items-center gap-1.5 hover:bg-[#637A67] disabled:opacity-50 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.stock_qty > 0 ? "Add" : "Sold Out"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

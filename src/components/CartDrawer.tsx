"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";
import {
  formatPKR,
  FREE_DELIVERY_THRESHOLD_PKR,
  calculateDeliveryFee,
} from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD_PKR) * 100);
  const deliveryFee = calculateDeliveryFee(cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#23201E]/45 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col border-l border-[#E7DFD4]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E7DFD4] flex items-center justify-between bg-[#F2ECE4]/50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#637A67]" />
            <h2 className="text-2xl font-serif font-medium text-[#23201E]">Your Bag</h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#E7DFD4]/60 text-[#23201E] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-6 py-3.5 bg-[#F6E6E8]/45 border-b border-[#E7DFD4]">
          <p className="text-xs text-[#23201E] flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
            {remainingForFree === 0 && cart.length > 0 ? (
              <span>
                You&apos;ve unlocked <strong>Free Delivery</strong> across Pakistan!
              </span>
            ) : (
              <span>
                Add <strong>{formatPKR(remainingForFree)}</strong> more for{" "}
                <strong>Free Delivery</strong>
              </span>
            )}
          </p>
          <div className="w-full h-1.5 bg-[#E7DFD4] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#637A67] transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F2ECE4] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#8FA893]" />
              </div>
              <h3 className="text-xl font-serif text-[#23201E] mb-1">Your bag is empty</h3>
              <p className="text-sm text-[#6E665E] mb-6 max-w-xs">
                Discover our gentle botanical cleansers, radiance serums, and barrier creams.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="px-6 py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#3A3532] transition-colors"
              >
                Explore Skincare
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const unitPrice = item.discount_price_pkr ?? item.price_pkr;
              return (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 rounded-2xl bg-white border border-[#E7DFD4]/80 shadow-2xs"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2ECE4] shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-medium text-[#23201E] hover:text-[#637A67] truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        className="text-[#6E665E] hover:text-rose-600 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6E665E] mt-0.5">{item.size_label}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E7DFD4] rounded-full bg-[#FAF8F5]">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#23201E] hover:text-[#637A67]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#23201E] hover:text-[#637A67]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#23201E]">
                        {formatPKR(unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E7DFD4] bg-white space-y-3">
            <div className="flex justify-between text-sm text-[#6E665E]">
              <span>Subtotal</span>
              <span className="font-medium text-[#23201E]">{formatPKR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-[#6E665E]">
              <span>Delivery</span>
              <span className="font-medium text-[#637A67]">
                {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#23201E] pt-2 border-t border-[#E7DFD4]">
              <span>Estimated Total</span>
              <span>{formatPKR(cartSubtotal + deliveryFee)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3A3532] transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

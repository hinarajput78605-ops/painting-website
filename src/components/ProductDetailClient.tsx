"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  ShoppingBag,
  Zap,
  Check,
  ShieldCheck,
  Truck,
  Sparkles,
  Plus,
  Minus,
} from "lucide-react";
import type { Product } from "@/lib/db";
import { formatPKR } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

interface Review {
  id: number;
  customer_name: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
}

export function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: Product;
  initialReviews: Review[];
  related: Product[];
}) {
  const { addToCart, showToast } = useStore();
  const router = useRouter();

  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"ingredients" | "how_to_use">("ingredients");

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingRev, setSubmittingRev] = useState(false);

  const activePrice = product.discount_price_pkr ?? product.price_pkr;
  const images =
    product.images.length > 0 ? product.images : ["/images/prod-serum.svg"];

  const handleBuyNow = () => {
    addToCart(product, qty, false);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setSubmittingRev(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          customer_name: revName,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviews((prev) => [data.review, ...prev]);
        setRevName("");
        setRevTitle("");
        setRevComment("");
        setRevRating(5);
        showToast("Thank you! Your review has been published.");
      } else {
        showToast(data.error || "Could not submit review.");
      }
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      {/* Top Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-[#F2ECE4] border border-[#E7DFD4]">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === idx
                      ? "border-[#23201E]"
                      : "border-[#E7DFD4] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 text-xs mb-2">
              <span className="px-3 py-1 rounded-full bg-[#F6E6E8] text-[#23201E] font-semibold uppercase tracking-wider">
                {product.category_slug.replace("-", " ")}
              </span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#C8A96A] text-[#C8A96A]" />
                <span className="font-semibold text-[#23201E]">{product.rating_avg.toFixed(1)}</span>
                <span className="text-[#6E665E]">({reviews.length} reviews)</span>
              </div>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#23201E] leading-tight">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-[#6E665E]">{product.size_label}</p>
          </div>

          {/* Pricing & Stock */}
          <div className="flex items-center justify-between flex-wrap gap-4 py-4 border-y border-[#E7DFD4]">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#23201E]">
                {formatPKR(activePrice)}
              </span>
              {product.discount_price_pkr && (
                <span className="text-lg text-[#6E665E] line-through">
                  {formatPKR(product.price_pkr)}
                </span>
              )}
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                product.stock_qty > 5
                  ? "bg-[#8FA893]/20 text-[#5F7864]"
                  : product.stock_qty > 0
                  ? "bg-amber-100 text-amber-800"
                  : "bg-rose-100 text-rose-700"
              }`}
            >
              {product.stock_qty > 5
                ? `In Stock (${product.stock_qty} available)`
                : product.stock_qty > 0
                ? `Low Stock (${product.stock_qty} left)`
                : "Out of Stock"}
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#23201E]/85 leading-relaxed">
            {product.description}
          </p>

          {/* Skin Types */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E665E] mb-2">
              Suitable Skin Types
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.skin_types.map((st) => (
                <span
                  key={st}
                  className="px-3 py-1 rounded-full bg-[#F2ECE4] text-xs font-medium text-[#23201E]"
                >
                  {st}
                </span>
              ))}
            </div>
          </div>

          {/* Benefits */}
          {product.benefits.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-[#E7DFD4] space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#637A67] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
                Key Benefits
              </h3>
              <ul className="space-y-2">
                {product.benefits.map((b, i) => (
                  <li key={i} className="text-sm text-[#23201E] flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#637A67] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#D8CEC1] rounded-full bg-white px-2 py-1.5">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#23201E] hover:text-[#637A67]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock_qty || 10, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-[#23201E] hover:text-[#637A67]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={product.stock_qty <= 0}
                onClick={() => addToCart(product, qty, true)}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#637A67] disabled:opacity-50 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock_qty > 0 ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                disabled={product.stock_qty <= 0}
                onClick={handleBuyNow}
                className="py-3.5 px-6 rounded-full bg-[#C8A96A] text-[#23201E] text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#B89758] disabled:opacity-50 transition-colors"
              >
                <Zap className="w-4 h-4" />
                Buy Now
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-[#6E665E]">
              <div className="flex items-center gap-2 bg-[#F2ECE4]/60 p-3 rounded-xl">
                <Truck className="w-4 h-4 text-[#637A67] shrink-0" />
                <span>Free delivery above Rs. 3,000</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F2ECE4]/60 p-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-[#637A67] shrink-0" />
                <span>Cash on Delivery available</span>
              </div>
            </div>
          </div>

          {/* Ingredients & How to Use Tabs */}
          <div className="pt-4">
            <div className="flex gap-6 border-b border-[#E7DFD4]">
              <button
                onClick={() => setActiveTab("ingredients")}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "ingredients"
                    ? "border-[#23201E] text-[#23201E]"
                    : "border-transparent text-[#6E665E]"
                }`}
              >
                Full Ingredients
              </button>
              <button
                onClick={() => setActiveTab("how_to_use")}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "how_to_use"
                    ? "border-[#23201E] text-[#23201E]"
                    : "border-transparent text-[#6E665E]"
                }`}
              >
                How to Use
              </button>
            </div>
            <div className="pt-4 text-sm text-[#6E665E] leading-relaxed">
              {activeTab === "ingredients" ? product.ingredients : product.how_to_use}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-16 pt-14 border-t border-[#E7DFD4]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold text-[#23201E]">
              Customer Reviews
            </h2>
            <p className="text-sm text-[#6E665E] mt-1">
              Share your experience with {product.name}.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-4"
            >
              <h3 className="font-serif text-xl font-semibold text-[#23201E]">Write a Review</h3>
              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="e.g. Ayesha K."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= revRating
                            ? "fill-[#C8A96A] text-[#C8A96A]"
                            : "text-[#D8CEC1]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">
                  Review Title
                </label>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Summarize your thoughts"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E665E] mb-1">Comment</label>
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="How does it feel on your skin?"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingRev}
                className="w-full py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
              >
                {submittingRev ? "Submitting..." : "Publish Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E7DFD4] text-center text-sm text-[#6E665E]">
                Be the first to review this product.
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-3xl p-6 border border-[#E7DFD4] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#C8A96A] text-[#C8A96A]"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#6E665E]">Verified Customer</span>
                  </div>
                  {rev.title && (
                    <h4 className="font-serif text-lg font-semibold text-[#23201E]">
                      {rev.title}
                    </h4>
                  )}
                  <p className="text-sm text-[#6E665E] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs font-semibold text-[#23201E] pt-1">
                    — {rev.customer_name}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-14 border-t border-[#E7DFD4]">
          <h2 className="font-serif text-3xl font-semibold text-[#23201E] mb-8">
            You May Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

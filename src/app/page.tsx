import React from "react";
import Link from "next/link";
import {
  Leaf,
  Award,
  ShieldCheck,
  Headphones,
  Truck,
  Star,
  ArrowRight,
  Camera,
} from "lucide-react";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterSection } from "@/components/NewsletterSection";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();

  const categories = db
    .prepare("SELECT * FROM categories ORDER BY display_order ASC LIMIT 8")
    .all() as Array<{
    id: number;
    name: string;
    slug: string;
    description: string;
    image_url: string;
  }>;

  const bestsellerRows = db
    .prepare("SELECT * FROM products WHERE is_bestseller = 1 ORDER BY id ASC LIMIT 4")
    .all() as unknown as ProductRow[];
  const bestsellers = bestsellerRows.map(serializeProduct);

  const reviews = db
    .prepare(
      `SELECT r.*, p.name as product_name, p.slug as product_slug
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.is_approved = 1
       ORDER BY r.id ASC LIMIT 6`
    )
    .all() as Array<{
    id: number;
    customer_name: string;
    rating: number;
    title: string;
    comment: string;
    product_name: string;
    product_slug: string;
  }>;

  const whyChooseUs = [
    {
      icon: Leaf,
      title: "Carefully Selected Ingredients",
      desc: "Thoughtful botanical extracts, ceramides, and vitamins chosen for gentle daily nourishment.",
    },
    {
      icon: Award,
      title: "Quality-Focused Products",
      desc: "Crafted in small batches with clean textures and skin-friendly pH balance.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Checkout",
      desc: "Pay seamlessly via Cash on Delivery, Bank Transfer, or encrypted online payment.",
    },
    {
      icon: Headphones,
      title: "Customer Support",
      desc: "Dedicated WhatsApp & email skincare concierge ready to help you build your ritual.",
    },
    {
      icon: Truck,
      title: "Convenient Delivery",
      desc: "Fast, tracked nationwide shipping across Pakistan—free on orders over Rs. 3,000.",
    },
  ];

  const igGallery = [
    { src: "/images/lifestyle-1.svg", caption: "Morning Serenity Ritual" },
    { src: "/images/prod-toner.jpg", caption: "Rosewater & Hyaluronic Mist" },
    { src: "/images/lifestyle-2.svg", caption: "Silky Barrier Textures" },
    { src: "/images/prod-serum.jpg", caption: "Lumi-C Radiance Drops" },
    { src: "/images/lifestyle-3.svg", caption: "Minimalist Vanity Shelf" },
    { src: "/images/prod-bundle.svg", caption: "The 4-Step Glow Box" },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#F2ECE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6 z-10 animate-fade-up">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7DFD4] text-xs font-semibold uppercase tracking-[0.2em] text-[#637A67]">
              Minimalist Botanical Luxury
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#23201E] leading-[1.08]">
              Natural Skincare — Reveal Your Natural Glow
            </h1>
            <p className="text-base sm:text-lg text-[#6E665E] max-w-xl leading-relaxed">
              Discover skincare essentials designed to nourish, protect, and enhance your natural
              beauty.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="px-8 py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors shadow-sm"
              >
                Shop Now
              </Link>
              <a
                href="#featured-collection"
                className="px-8 py-3.5 rounded-full bg-white/85 text-[#23201E] border border-[#D8CEC1] text-sm font-medium hover:bg-white transition-colors"
              >
                Explore Collection
              </a>
            </div>
            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-[#6E665E]">
              <span>✓ Dermatologist-Inspired Formulas</span>
              <span>✓ Free Shipping Over Rs. 3,000</span>
              <span>✓ Cash on Delivery</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white/60 aspect-[3/2] bg-[#FAF8F5]">
              <img
                src="/images/hero-banner.webp"
                alt="Solène luxury botanical skincare collection"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
              Curated Essentials
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#23201E] hover:text-[#637A67] transition-colors"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-3xl border border-[#E7DFD4]/80 overflow-hidden hover:shadow-md transition-all duration-300"
            >
              <div className="aspect-square bg-[#F2ECE4] overflow-hidden">
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 text-center">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#23201E] group-hover:text-[#637A67] transition-colors">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BEST SELLING PRODUCTS */}
      <section className="py-16 lg:py-20 bg-[#F2ECE4]/55 border-y border-[#E7DFD4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C8A96A]">
                Community Favorites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
                Best Selling Products
              </h2>
            </div>
            <Link
              href="/shop?bestseller=1"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#23201E] hover:text-[#637A67]"
            >
              Shop All Bestsellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
            The Solène Standard
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
            Why Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {whyChooseUs.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-6 border border-[#E7DFD4] text-center flex flex-col items-center shadow-2xs"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F6E6E8]/70 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#637A67]" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#23201E] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6E665E] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. FEATURED COLLECTION */}
      <section
        id="featured-collection"
        className="py-16 lg:py-20 bg-[#FAF8F5] border-t border-[#E7DFD4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C8A96A]">
              Curated Rituals
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
              Featured Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="group relative rounded-3xl overflow-hidden bg-[#F2ECE4] border border-[#E7DFD4] aspect-[4/5]">
              <img
                src="/images/lifestyle-1.svg"
                alt="Morning Glow Collection"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23201E]/75 via-[#23201E]/15 to-transparent flex flex-col justify-end p-7 text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#F6E6E8]">
                  AM Radiance
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                  The Morning Glow Edit
                </h3>
                <p className="text-xs text-white/85 mt-1.5 mb-4">
                  Vitamin C, rosewater hydration, and zero-white-cast SPF 50+.
                </p>
                <Link
                  href="/product/complete-morning-glow-ritual"
                  className="inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-full bg-[#FAF8F5] text-[#23201E] text-xs font-semibold hover:bg-[#C8A96A] hover:text-white transition-colors"
                >
                  Shop Ritual <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="group relative rounded-3xl overflow-hidden bg-[#F2ECE4] border border-[#E7DFD4] aspect-[4/5]">
              <img
                src="/images/lifestyle-2.svg"
                alt="Barrier Repair Collection"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23201E]/75 via-[#23201E]/15 to-transparent flex flex-col justify-end p-7 text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#F6E6E8]">
                  Deep Comfort
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                  Velvet Barrier Care
                </h3>
                <p className="text-xs text-white/85 mt-1.5 mb-4">
                  Ceramides, squalane, and chamomile for soft, cushioned skin.
                </p>
                <Link
                  href="/shop?category=moisturizers"
                  className="inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-full bg-[#FAF8F5] text-[#23201E] text-xs font-semibold hover:bg-[#C8A96A] hover:text-white transition-colors"
                >
                  Explore Moisturizers <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="group relative rounded-3xl overflow-hidden bg-[#F2ECE4] border border-[#E7DFD4] aspect-[4/5]">
              <img
                src="/images/prod-bundle.svg"
                alt="Skincare Gift Sets"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23201E]/75 via-[#23201E]/15 to-transparent flex flex-col justify-end p-7 text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#F6E6E8]">
                  Save Up To 18%
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                  Curated Gift Bundles
                </h3>
                <p className="text-xs text-white/85 mt-1.5 mb-4">
                  Thoughtfully paired full-size essentials in keepsake packaging.
                </p>
                <Link
                  href="/shop?category=skincare-bundles"
                  className="inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-full bg-[#FAF8F5] text-[#23201E] text-xs font-semibold hover:bg-[#C8A96A] hover:text-white transition-colors"
                >
                  Shop Bundles <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="py-16 lg:py-20 bg-[#F2ECE4]/55 border-t border-[#E7DFD4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
              Loved Across Pakistan
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
              Customer Reviews
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-3xl p-6 border border-[#E7DFD4] shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#C8A96A] text-[#C8A96A]"
                      />
                    ))}
                  </div>
                  {rev.title && (
                    <h3 className="font-serif text-xl font-semibold text-[#23201E] mb-2">
                      &ldquo;{rev.title}&rdquo;
                    </h3>
                  )}
                  <p className="text-sm text-[#6E665E] leading-relaxed">{rev.comment}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F2ECE4] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#23201E]">{rev.customer_name}</span>
                  <Link
                    href={`/product/${rev.product_slug}`}
                    className="text-[#637A67] hover:underline truncate max-w-[160px]"
                  >
                    {rev.product_name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SUBSCRIPTION */}
      <NewsletterSection />

      {/* 8. INSTAGRAM GALLERY */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C8A96A] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              @soleneskin.pk
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23201E] mt-1">
              Skincare Inspiration
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-medium text-[#637A67] hover:underline"
          >
            Shop the Feed →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {igGallery.map((tile, idx) => (
            <Link
              key={idx}
              href="/shop"
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#F2ECE4] border border-[#E7DFD4]"
            >
              <img
                src={tile.src}
                alt={tile.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-[#23201E]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3 text-center">
                <span className="text-xs font-medium text-white">{tile.caption}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

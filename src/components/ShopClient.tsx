"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/db";
import { SKIN_TYPES, formatPKR } from "@/lib/format";
import { ProductCard } from "./ProductCard";

interface Category {
  id: number;
  name: string;
  slug: string;
  product_count?: number;
}

export function ShopClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [skinType, setSkinType] = useState(searchParams.get("skinType") || "all");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [maxPrice, setMaxPrice] = useState<number>(Number(searchParams.get("maxPrice") || 12000));
  const [sort, setSort] = useState(searchParams.get("sort") || "popular");
  const [bestsellerOnly, setBestsellerOnly] = useState(searchParams.get("bestseller") === "1");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState(initialProducts.length);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query param changes (e.g. clicking navbar links)
  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSkinType(searchParams.get("skinType") || "all");
    setSearch(searchParams.get("search") || "");
    setBestsellerOnly(searchParams.get("bestseller") === "1");
    setPage(1);
  }, [searchParams]);

  const fetchProducts = useCallback(
    async (targetPage: number, append: boolean) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category && category !== "all") params.set("category", category);
        if (skinType && skinType !== "all") params.set("skinType", skinType);
        if (search.trim()) params.set("search", search.trim());
        if (maxPrice < 12000) params.set("maxPrice", String(maxPrice));
        if (sort) params.set("sort", sort);
        if (bestsellerOnly) params.set("bestseller", "1");
        params.set("page", String(targetPage));
        params.set("limit", "8");

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (res.ok) {
          setProducts((prev) => (append ? [...prev, ...data.products] : data.products));
          setTotal(data.total);
          setTotalPages(data.totalPages);
        }
      } finally {
        setLoading(false);
      }
    },
    [category, skinType, search, maxPrice, sort, bestsellerOnly]
  );

  useEffect(() => {
    fetchProducts(1, false);
    setPage(1);
  }, [fetchProducts]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchProducts(next, true);
  };

  const resetFilters = () => {
    setCategory("all");
    setSkinType("all");
    setSearch("");
    setMaxPrice(12000);
    setSort("popular");
    setBestsellerOnly(false);
    router.push("/shop");
  };

  const FilterPanel = (
    <div className="space-y-7">
      {/* Search */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E665E] mb-3">
          Search
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 text-[#6E665E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skincare..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E665E] mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory("all")}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
              category === "all"
                ? "bg-[#23201E] text-[#FAF8F5] font-medium"
                : "text-[#23201E] hover:bg-[#F2ECE4]"
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors ${
                category === c.slug
                  ? "bg-[#23201E] text-[#FAF8F5] font-medium"
                  : "text-[#23201E] hover:bg-[#F2ECE4]"
              }`}
            >
              <span>{c.name}</span>
              {c.product_count !== undefined && (
                <span className="text-xs opacity-70">{c.product_count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Skin Type Filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E665E] mb-3">
          Skin Type
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSkinType("all")}
            className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
              skinType === "all"
                ? "bg-[#637A67] text-white border-[#637A67]"
                : "bg-white text-[#23201E] border-[#E7DFD4] hover:border-[#8FA893]"
            }`}
          >
            All
          </button>
          {SKIN_TYPES.map((st) => (
            <button
              key={st}
              onClick={() => setSkinType(st)}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                skinType.toLowerCase() === st.toLowerCase()
                  ? "bg-[#637A67] text-white border-[#637A67]"
                  : "bg-white text-[#23201E] border-[#E7DFD4] hover:border-[#8FA893]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-[#23201E]">
            {maxPrice >= 12000 ? "Any" : formatPKR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1500}
          max={12000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#637A67]"
        />
        <div className="flex justify-between text-[11px] text-[#6E665E] mt-1">
          <span>Rs. 1,500</span>
          <span>Rs. 12,000+</span>
        </div>
      </div>

      {/* Bestseller toggle */}
      <label className="flex items-center gap-2.5 text-sm text-[#23201E] cursor-pointer">
        <input
          type="checkbox"
          checked={bestsellerOnly}
          onChange={(e) => setBestsellerOnly(e.target.checked)}
          className="rounded accent-[#637A67] w-4 h-4"
        />
        <span>Best Sellers Only</span>
      </label>

      <button
        onClick={resetFilters}
        className="w-full py-2.5 rounded-full border border-[#D8CEC1] text-xs font-medium text-[#23201E] hover:bg-[#F2ECE4] transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E7DFD4]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
            Solène Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#23201E] mt-1">
            {category === "all"
              ? bestsellerOnly
                ? "Best Selling Skincare"
                : "Shop All Skincare"
              : categories.find((c) => c.slug === category)?.name || "Shop"}
          </h1>
          <p className="text-sm text-[#6E665E] mt-1">
            Showing {products.length} of {total} essentials
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E7DFD4] text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 rounded-full bg-white border border-[#E7DFD4] text-sm text-[#23201E] focus:outline-none focus:border-[#8FA893]"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 bg-[#FAF8F5] rounded-3xl p-6 border border-[#E7DFD4]">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading && products.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-3xl bg-[#F2ECE4] animate-pulse border border-[#E7DFD4]"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E7DFD4] p-12 text-center">
              <h3 className="font-serif text-2xl text-[#23201E]">No matching products found</h3>
              <p className="text-sm text-[#6E665E] mt-2 mb-6">
                Try clearing a filter or adjusting your search query.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {page < totalPages && (
                <div className="mt-10 text-center">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-8 py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors disabled:opacity-50"
                  >
                    {loading ? "Loading..." : "Load More Products"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#23201E]/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[88vw] bg-[#FAF8F5] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E7DFD4]">
              <h2 className="font-serif text-2xl font-semibold">Filters</h2>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full hover:bg-[#F2ECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

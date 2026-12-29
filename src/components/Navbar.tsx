"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "./StoreProvider";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  { label: "Skincare", href: "/shop?category=face-serums" },
  { label: "Face Care", href: "/shop?category=face-wash" },
  { label: "Body Care", href: "/shop?category=body-lotions" },
  { label: "Best Sellers", href: "/shop?bestseller=1" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const { cartCount, setIsCartOpen, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#23201E] text-[#FAF8F5] text-xs py-2 px-4 text-center tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
            Free delivery on orders above Rs. 3,000
          </span>
          <span className="hidden sm:inline text-[#C8A96A]">•</span>
          <span className="text-[#F6E6E8]">
            Seasonal Offer: Use <strong className="font-semibold text-white">WELCOME10</strong> for 10% OFF
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E7DFD4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 -ml-2 text-[#23201E] hover:text-[#637A67]"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex flex-col items-start shrink-0">
            <span className="font-serif text-2xl sm:text-3xl font-semibold tracking-[0.22em] text-[#23201E] leading-none">
              SOLÈNE
            </span>
            <span className="text-[9px] uppercase tracking-[0.32em] text-[#6E665E] mt-1">
              Botanical Skincare
            </span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[13px] font-medium text-[#23201E]/85 hover:text-[#637A67] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Search products"
              className="p-2 rounded-full hover:bg-[#F2ECE4] text-[#23201E] transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href={user?.role === "admin" ? "/admin" : "/account"}
              aria-label="My Account"
              className="p-2 rounded-full hover:bg-[#F2ECE4] text-[#23201E] transition-colors flex items-center gap-1"
            >
              {user?.role === "admin" ? (
                <ShieldCheck className="w-5 h-5 text-[#637A67]" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative p-2 rounded-full hover:bg-[#F2ECE4] text-[#23201E] transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#637A67] text-white text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar Drop-down */}
        {searchOpen && (
          <div className="border-t border-[#E7DFD4] bg-[#FAF8F5] py-3 px-4">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6E665E] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cleansers, vitamin C serum, sunscreen, ceramides..."
                  autoFocus
                  className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#3A3532]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-[#6E665E] hover:text-[#23201E]"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#23201E]/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#FAF8F5] h-full shadow-2xl flex flex-col border-r border-[#E7DFD4]">
            <div className="p-5 border-b border-[#E7DFD4] flex items-center justify-between">
              <span className="font-serif text-2xl font-semibold tracking-[0.2em]">SOLÈNE</span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-full hover:bg-[#F2ECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-5 space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#23201E] hover:bg-[#F2ECE4]"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 mt-4 border-t border-[#E7DFD4] space-y-1">
                <Link
                  href="/track-order"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#6E665E] hover:bg-[#F2ECE4]"
                >
                  Track Order
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#6E665E] hover:bg-[#F2ECE4]"
                >
                  My Account
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#637A67] font-medium hover:bg-[#F2ECE4]"
                >
                  Admin Dashboard
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

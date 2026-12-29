"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Camera, Globe, Send, CheckCircle2 } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setMsg(data.message);
        setEmail("");
      } else {
        setStatus("error");
        setMsg(data.error || "Unable to subscribe.");
      }
    } catch {
      setStatus("error");
      setMsg("Something went wrong. Please try again.");
    }
  };

  return (
    <footer className="bg-[#23201E] text-[#FAF8F5] border-t border-[#3B3531]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <span className="font-serif text-3xl font-semibold tracking-[0.22em] text-white">
                SOLÈNE
              </span>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A96A] mt-1">
                Botanical Skincare
              </p>
            </div>
            <p className="text-sm text-[#CFC7BE] leading-relaxed max-w-sm">
              Mindfully formulated daily skincare rituals crafted with gentle botanicals,
              ceramides, and vitamins to nourish and enhance your natural glow.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="p-2.5 rounded-full bg-white/8 hover:bg-[#C8A96A] hover:text-[#23201E] transition-colors"
              >
                <Camera className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="p-2.5 rounded-full bg-white/8 hover:bg-[#C8A96A] hover:text-[#23201E] transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A96A]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CFC7BE]">
              <li><Link href="/shop" className="hover:text-white transition-colors">Shop All</Link></li>
              <li><Link href="/shop?bestseller=1" className="hover:text-white transition-colors">Best Sellers</Link></li>
              <li><Link href="/shop?category=skincare-bundles" className="hover:text-white transition-colors">Skincare Bundles</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/admin" className="hover:text-[#C8A96A] transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A96A]">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CFC7BE]">
              <li><Link href="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-white transition-colors">Shipping & Delivery Policy</Link></li>
              <li><Link href="/return-policy" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A96A]">
              Stay Connected
            </h4>
            <div className="space-y-2 text-xs text-[#CFC7BE]">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C8A96A]" />
                care@soleneskin.pk
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C8A96A]" />
                +92 300 123 4567 (Mon–Sat, 10am–7pm)
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C8A96A]" />
                Clifton Block 4, Karachi, Pakistan
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="pt-2">
              <label className="block text-xs text-[#CFC7BE] mb-2">
                Get 10% OFF your first order
              </label>
              <div className="flex items-center bg-white/8 rounded-full border border-white/15 p-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-transparent text-xs text-white placeholder-[#A79E95] px-3 py-1.5 flex-1 focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  aria-label="Subscribe"
                  className="p-2 rounded-full bg-[#C8A96A] text-[#23201E] hover:bg-[#D8BA7C] transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {msg && (
                <p
                  className={`mt-2 text-[11px] flex items-center gap-1 ${
                    status === "success" ? "text-[#8FA893]" : "text-rose-300"
                  }`}
                >
                  {status === "success" && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>{msg}</span>
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A79E95]">
          <p>© {new Date().getFullYear()} Solène Botanicals. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-white/8 text-[#CFC7BE] border border-white/10">
              Cash on Delivery
            </span>
            <span className="px-2.5 py-1 rounded bg-white/8 text-[#CFC7BE] border border-white/10">
              Bank Transfer
            </span>
            <span className="px-2.5 py-1 rounded bg-white/8 text-[#CFC7BE] border border-white/10">
              VISA / Mastercard
            </span>
            <span className="px-2.5 py-1 rounded bg-white/8 text-[#CFC7BE] border border-white/10">
              PKR (Rs.)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

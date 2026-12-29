"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How long does delivery take across Pakistan?",
    a: "Orders are dispatched within 24 business hours. Delivery typically takes 2–3 working days for Karachi, Lahore, and Islamabad, and 3–5 working days for other cities.",
  },
  {
    q: "Do you offer Free Delivery?",
    a: "Yes! All orders above Rs. 3,000 qualify for complimentary nationwide shipping. Orders below Rs. 3,000 have a flat Rs. 250 delivery charge.",
  },
  {
    q: "Are your products suitable for sensitive skin?",
    a: "Our formulas are crafted with soothing botanicals, pH-balanced cleansers, and minimal fragrance. However, we always recommend performing a small patch test before introducing any new skincare product.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept Cash on Delivery (COD) across Pakistan, Bank Transfer (IBFT), and Online Card/Wallet payments.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "Yes, unopened and unused products in original packaging can be returned or exchanged within 7 days of delivery. Please see our Return & Refund Policy for details.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
          Support Center
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23201E] mt-1">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-[#E7DFD4] overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
              >
                <span className="font-serif text-xl font-semibold text-[#23201E]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#6E665E] transition-transform shrink-0 ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              {open && (
                <div className="px-6 pb-5 text-sm text-[#6E665E] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-[#23201E]">Terms & Conditions</h1>
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E7DFD4] space-y-5 text-sm text-[#6E665E] leading-relaxed">
        <p>
          Welcome to Solène Botanicals. By browsing or placing an order on our website, you agree to
          these terms. All prices are listed in Pakistani Rupees (PKR) and are inclusive of
          applicable taxes.
        </p>
        <p>
          Our skincare products are cosmetic formulations intended for external daily care and
          nourishment. They are not intended to diagnose, treat, cure, or prevent any medical skin
          condition. Always patch test before full application.
        </p>
      </div>
    </div>
  );
}

import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-[#23201E]">Privacy Policy</h1>
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E7DFD4] space-y-5 text-sm text-[#6E665E] leading-relaxed">
        <p>
          Solène Botanicals respects your privacy. We collect only the information necessary to
          process your orders, deliver your parcels, and improve your shopping experience—such as
          your name, email address, phone number, and delivery address.
        </p>
        <p>
          We never sell or rent your personal data to third parties. Information is shared solely
          with trusted courier partners for order fulfillment. You may request deletion of your
          account data anytime by emailing care@soleneskin.pk.
        </p>
      </div>
    </div>
  );
}

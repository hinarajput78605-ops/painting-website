import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
};

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-[#23201E]">
        Return & Refund Policy
      </h1>
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E7DFD4] space-y-5 text-sm text-[#6E665E] leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            7-Day Hassle-Free Returns
          </h2>
          <p>
            If you are not satisfied with your purchase, you may request a return or exchange
            within 7 days of receiving your order, provided the product is unopened, unused, and in
            its original sealed packaging.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            Damaged or Incorrect Items
          </h2>
          <p>
            In the rare event that your parcel arrives damaged or with an incorrect item, please
            contact our WhatsApp concierge or email care@soleneskin.pk within 48 hours with a
            photo of the item, and we will arrange a free replacement immediately.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            Refund Processing
          </h2>
          <p>
            Approved refunds are processed within 5–7 business days via bank transfer or your
            original online payment method.
          </p>
        </section>
      </div>
    </div>
  );
}

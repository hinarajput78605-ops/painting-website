import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
};

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-[#23201E]">
        Shipping & Delivery Policy
      </h1>
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E7DFD4] space-y-5 text-sm text-[#6E665E] leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            Delivery Charges
          </h2>
          <p>
            We offer <strong>Free Nationwide Delivery</strong> on all orders of Rs. 3,000 or
            above. Orders below Rs. 3,000 incur a flat shipping fee of Rs. 250 anywhere in
            Pakistan.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            Processing & Transit Times
          </h2>
          <p>
            Orders placed before 2:00 PM PKT (Monday–Saturday) are dispatched the same business
            day. Major cities (Karachi, Lahore, Islamabad, Rawalpindi) receive parcels within 2–3
            working days; other cities within 3–5 working days.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#23201E] mb-2">
            Order Tracking
          </h2>
          <p>
            Once dispatched, you can check your live parcel status anytime on our{" "}
            <a href="/track-order" className="text-[#637A67] underline">
              Order Tracking
            </a>{" "}
            page using your order number.
          </p>
        </section>
      </div>
    </div>
  );
}

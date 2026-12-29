"use client";

import React, { useState } from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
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
        setMessage(data.message);
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe.");
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-[#F6E6E8]/55 border-y border-[#E7DFD4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#637A67] text-xs font-semibold uppercase tracking-widest mb-4 border border-[#E7DFD4]">
          <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
          Join the Solène Ritual
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#23201E]">
          Get 10% OFF Your First Order
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#6E665E] max-w-xl mx-auto">
          Subscribe for gentle skincare guides, early access to seasonal launches, and an instant
          welcome treat.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-7 max-w-md mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 px-5 py-3.5 rounded-full bg-white border border-[#E7DFD4] text-sm focus:outline-none focus:border-[#8FA893]"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-7 py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors disabled:opacity-60"
          >
            {status === "loading" ? "Subscribing..." : "Claim 10% Off"}
          </button>
        </form>

        {message && (
          <p
            className={`mt-4 text-sm inline-flex items-center gap-2 ${
              status === "success" ? "text-[#637A67] font-medium" : "text-rose-600"
            }`}
          >
            {status === "success" && <CheckCircle2 className="w-4 h-4" />}
            <span>{message}</span>
          </p>
        )}
      </div>
    </section>
  );
}

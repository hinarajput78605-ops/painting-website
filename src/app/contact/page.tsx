"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, MessageCircle, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setFeedback(data.message);
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      } else {
        setStatus("error");
        setFeedback(data.error || "Unable to send message.");
      }
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
          We&apos;re Here to Help
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23201E] mt-1">
          Contact Us
        </h1>
        <p className="text-sm text-[#6E665E] mt-2">
          Questions about your order, delivery, or building a gentle daily routine? Reach out anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-7 border border-[#E7DFD4] space-y-5">
            <h2 className="font-serif text-2xl font-semibold">Customer Concierge</h2>
            <div className="space-y-4 text-sm text-[#6E665E]">
              <p className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#637A67] shrink-0" />
                <span>care@soleneskin.pk</span>
              </p>
              <p className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#637A67] shrink-0" />
                <span>+92 300 123 4567 (Mon–Sat, 10:00 AM – 7:00 PM)</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#637A67] shrink-0" />
                <span>Suite 14, Clifton Block 4, Karachi, Pakistan</span>
              </p>
            </div>
            <a
              href="https://wa.me/923001234567"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] text-white text-xs font-semibold hover:bg-[#1FB857]"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-8 border border-[#E7DFD4] space-y-4"
        >
          <h2 className="font-serif text-2xl font-semibold">Send a Message</h2>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl text-sm flex items-center gap-2 ${
                status === "success"
                  ? "bg-[#8FA893]/20 text-[#5F7864]"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {status === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{feedback}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E665E] mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#6E665E] mb-1">Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7DFD4] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="px-8 py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
          >
            {status === "loading" ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}

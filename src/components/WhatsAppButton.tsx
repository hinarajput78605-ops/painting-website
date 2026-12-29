"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const phone = "923001234567";
  const text = encodeURIComponent("Hello Solène Skincare! I would like help choosing a routine.");
  return (
    <a
      href={`https://wa.me/${phone}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#1FB857] hover:scale-105 transition-all duration-200"
    >
      <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">
        Skin Concierge
      </span>
    </a>
  );
}

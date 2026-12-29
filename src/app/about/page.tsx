import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Solène Botanicals — our philosophy, ingredients, and commitment to gentle daily skincare.",
};

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#637A67]">
            Our Story
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23201E] leading-tight">
            Skincare Rooted in Calm, Botanical Rituals
          </h1>
          <p className="text-base text-[#6E665E] leading-relaxed">
            Solène was born from a simple belief: daily skincare should feel like a quiet moment
            of care rather than a complicated chore. We pair time-tested botanicals—like Damask
            rosewater, Roman chamomile, and sea buckthorn—with barrier-loving ceramides and
            gentle vitamins.
          </p>
          <p className="text-base text-[#6E665E] leading-relaxed">
            Every formula is crafted for South Asian climates and diverse skin types, offering
            breathable textures that absorb effortlessly without heaviness or residue.
          </p>
          <Link
            href="/shop"
            className="inline-block px-7 py-3.5 rounded-full bg-[#23201E] text-[#FAF8F5] text-sm font-medium hover:bg-[#637A67] transition-colors"
          >
            Explore Our Essentials
          </Link>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-[#E7DFD4] bg-[#F2ECE4] aspect-square">
            <img
              src="/images/lifestyle-3.svg"
              alt="Solène studio vanity"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Leaf,
            title: "Thoughtful Botanicals",
            desc: "We select soothing plant extracts alongside proven humectants and antioxidants.",
          },
          {
            icon: Heart,
            title: "Gentle by Design",
            desc: "pH-balanced, sulfate-free, and crafted to comfort rather than overwhelm your skin.",
          },
          {
            icon: Sparkles,
            title: "Transparent Labelling",
            desc: "Full ingredient lists and clear usage guidance on every single product page.",
          },
        ].map((v) => {
          const Icon = v.icon;
          return (
            <div key={v.title} className="bg-white rounded-3xl p-7 border border-[#E7DFD4] space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F6E6E8] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#637A67]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold">{v.title}</h2>
              <p className="text-sm text-[#6E665E] leading-relaxed">{v.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

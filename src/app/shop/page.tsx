import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Skincare",
  description:
    "Browse gentle cleansers, radiance serums, barrier moisturizers, invisible SPF, and curated skincare bundles.",
};

export default function ShopPage() {
  const db = getDb();
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_slug = c.slug) as product_count
       FROM categories c ORDER BY c.display_order ASC`
    )
    .all() as Array<{ id: number; name: string; slug: string; product_count: number }>;

  const rows = db
    .prepare("SELECT * FROM products ORDER BY is_bestseller DESC, id ASC LIMIT 8")
    .all() as unknown as ProductRow[];
  const initialProducts = rows.map(serializeProduct);

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading collection...</div>}>
      <ShopClient initialProducts={initialProducts} categories={categories} />
    </Suspense>
  );
}

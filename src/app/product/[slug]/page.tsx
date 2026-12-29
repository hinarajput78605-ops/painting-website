import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as
    | ProductRow
    | undefined;
  if (!row) return { title: "Product Not Found" };

  return {
    title: row.name,
    description: row.short_description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as
    | ProductRow
    | undefined;

  if (!row) {
    notFound();
  }

  const product = serializeProduct(row);
  const reviews = db
    .prepare(
      "SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY id DESC"
    )
    .all(product.id) as Array<{
    id: number;
    customer_name: string;
    rating: number;
    title: string;
    comment: string;
    created_at: string;
  }>;

  const relatedRows = db
    .prepare("SELECT * FROM products WHERE id != ? ORDER BY is_bestseller DESC LIMIT 4")
    .all(product.id) as unknown as ProductRow[];
  const related = relatedRows.map(serializeProduct);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    brand: {
      "@type": "Brand",
      name: "Solène Botanicals",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.discount_price_pkr ?? product.price_pkr,
      availability:
        product.stock_qty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating_avg,
      reviewCount: Math.max(1, reviews.length),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        related={related}
      />
    </>
  );
}

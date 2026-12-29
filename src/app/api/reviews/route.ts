import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const db = getDb();
  const productId = req.nextUrl.searchParams.get("productId");
  const all = req.nextUrl.searchParams.get("all");

  if (all === "1") {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const reviews = db
      .prepare(
        `SELECT r.*, p.name as product_name, p.slug as product_slug
         FROM reviews r
         JOIN products p ON p.id = r.product_id
         ORDER BY r.id DESC`
      )
      .all();
    return NextResponse.json({ reviews });
  }

  if (productId) {
    const reviews = db
      .prepare("SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY id DESC")
      .all(Number(productId));
    return NextResponse.json({ reviews });
  }

  const featured = db
    .prepare(
      `SELECT r.*, p.name as product_name, p.slug as product_slug
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.is_approved = 1 AND r.rating >= 4
       ORDER BY r.id DESC LIMIT 6`
    )
    .all();
  return NextResponse.json({ reviews: featured });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const product_id = Number(body.product_id);
  const customer_name = String(body.customer_name || "").trim();
  const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
  const title = String(body.title || "").trim();
  const comment = String(body.comment || "").trim();

  if (!product_id || !customer_name || !comment) {
    return NextResponse.json(
      { error: "Product, name, and review comment are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const prod = db.prepare("SELECT id FROM products WHERE id = ?").get(product_id);
  if (!prod) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const res = db
    .prepare(
      "INSERT INTO reviews (product_id, customer_name, rating, title, comment, is_verified, is_approved) VALUES (?, ?, ?, ?, ?, 1, 1)"
    )
    .run(product_id, customer_name, rating, title, comment);

  recomputeProductRating(product_id);

  const review = db.prepare("SELECT * FROM reviews WHERE id = ?").get(res.lastInsertRowid);
  return NextResponse.json({ review }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const id = Number(body.id);
  const is_approved = body.is_approved ? 1 : 0;
  const db = getDb();
  const existing = db.prepare("SELECT product_id FROM reviews WHERE id = ?").get(id) as
    | { product_id: number }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  db.prepare("UPDATE reviews SET is_approved = ? WHERE id = ?").run(is_approved, id);
  recomputeProductRating(existing.product_id);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number(req.nextUrl.searchParams.get("id"));
  const db = getDb();
  const existing = db.prepare("SELECT product_id FROM reviews WHERE id = ?").get(id) as
    | { product_id: number }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
  recomputeProductRating(existing.product_id);
  return NextResponse.json({ success: true });
}

function recomputeProductRating(productId: number) {
  const db = getDb();
  const stats = db
    .prepare(
      "SELECT COUNT(*) as cnt, AVG(rating) as avg_rating FROM reviews WHERE product_id = ? AND is_approved = 1"
    )
    .get(productId) as { cnt: number; avg_rating: number | null };

  db.prepare("UPDATE products SET review_count = ?, rating_avg = ? WHERE id = ?").run(
    stats.cnt,
    stats.avg_rating ? Number(stats.avg_rating.toFixed(1)) : 5.0,
    productId
  );
}

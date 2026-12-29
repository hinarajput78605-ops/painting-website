import { NextRequest, NextResponse } from "next/server";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = getDb();

  const row = db
    .prepare("SELECT * FROM products WHERE slug = ? OR id = ?")
    .get(slug, Number(slug) || -1) as unknown as ProductRow | undefined;

  if (!row) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const product = serializeProduct(row);
  const reviews = db
    .prepare(
      "SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY id DESC"
    )
    .all(product.id);

  const relatedRows = db
    .prepare(
      "SELECT * FROM products WHERE category_slug = ? AND id != ? LIMIT 4"
    )
    .all(product.category_slug, product.id) as unknown as ProductRow[];

  let related = relatedRows.map(serializeProduct);
  if (related.length < 4) {
    const extraRows = db
      .prepare("SELECT * FROM products WHERE id != ? ORDER BY is_bestseller DESC LIMIT ?")
      .all(product.id, 4 - related.length) as unknown as ProductRow[];
    const seen = new Set(related.map((r) => r.id));
    for (const r of extraRows.map(serializeProduct)) {
      if (!seen.has(r.id)) related.push(r);
    }
  }

  return NextResponse.json({ product, reviews, related });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM products WHERE slug = ? OR id = ?")
    .get(slug, Number(slug) || -1) as unknown as ProductRow | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const body = await req.json();
  db.prepare(
    `UPDATE products SET
      name = ?,
      short_description = ?,
      description = ?,
      price_pkr = ?,
      discount_price_pkr = ?,
      category_slug = ?,
      skin_types = ?,
      ingredients = ?,
      benefits = ?,
      how_to_use = ?,
      size_label = ?,
      stock_qty = ?,
      images = ?,
      is_bestseller = ?,
      is_featured = ?
    WHERE id = ?`
  ).run(
    body.name ?? existing.name,
    body.short_description ?? existing.short_description,
    body.description ?? existing.description,
    body.price_pkr !== undefined ? Number(body.price_pkr) : existing.price_pkr,
    body.discount_price_pkr !== undefined
      ? body.discount_price_pkr === null || body.discount_price_pkr === ""
        ? null
        : Number(body.discount_price_pkr)
      : existing.discount_price_pkr,
    body.category_slug ?? existing.category_slug,
    body.skin_types ? JSON.stringify(body.skin_types) : existing.skin_types,
    body.ingredients ?? existing.ingredients,
    body.benefits ? JSON.stringify(body.benefits) : existing.benefits,
    body.how_to_use ?? existing.how_to_use,
    body.size_label ?? existing.size_label,
    body.stock_qty !== undefined ? Number(body.stock_qty) : existing.stock_qty,
    body.images ? JSON.stringify(body.images) : existing.images,
    body.is_bestseller !== undefined ? (body.is_bestseller ? 1 : 0) : existing.is_bestseller,
    body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
    existing.id
  );

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(existing.id) as unknown as ProductRow;
  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const db = getDb();
  const info = db
    .prepare("DELETE FROM products WHERE slug = ? OR id = ?")
    .run(slug, Number(slug) || -1);

  if (info.changes === 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

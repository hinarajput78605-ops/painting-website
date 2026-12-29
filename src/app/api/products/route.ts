import { NextRequest, NextResponse } from "next/server";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  const db = getDb();
  const sp = req.nextUrl.searchParams;

  const category = sp.get("category")?.trim() || "";
  const skinType = sp.get("skinType")?.trim() || "";
  const search = sp.get("search")?.trim().toLowerCase() || "";
  const minPrice = Number(sp.get("minPrice") || 0);
  const maxPrice = Number(sp.get("maxPrice") || 0);
  const sort = sp.get("sort") || "popular";
  const bestseller = sp.get("bestseller");
  const featured = sp.get("featured");
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 12)));

  let rows = db.prepare("SELECT * FROM products").all() as unknown as ProductRow[];
  let products = rows.map(serializeProduct);

  if (category && category !== "all") {
    products = products.filter((p) => p.category_slug === category);
  }
  if (skinType && skinType !== "all") {
    products = products.filter((p) =>
      p.skin_types.some((st) => st.toLowerCase() === skinType.toLowerCase())
    );
  }
  if (search) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.short_description.toLowerCase().includes(search) ||
        p.ingredients.toLowerCase().includes(search) ||
        p.category_slug.toLowerCase().includes(search)
    );
  }
  if (minPrice > 0) {
    products = products.filter((p) => (p.discount_price_pkr ?? p.price_pkr) >= minPrice);
  }
  if (maxPrice > 0) {
    products = products.filter((p) => (p.discount_price_pkr ?? p.price_pkr) <= maxPrice);
  }
  if (bestseller === "1" || bestseller === "true") {
    products = products.filter((p) => p.is_bestseller);
  }
  if (featured === "1" || featured === "true") {
    products = products.filter((p) => p.is_featured);
  }

  switch (sort) {
    case "newest":
      products.sort((a, b) => b.id - a.id);
      break;
    case "price_asc":
      products.sort(
        (a, b) => (a.discount_price_pkr ?? a.price_pkr) - (b.discount_price_pkr ?? b.price_pkr)
      );
      break;
    case "price_desc":
      products.sort(
        (a, b) => (b.discount_price_pkr ?? b.price_pkr) - (a.discount_price_pkr ?? a.price_pkr)
      );
      break;
    case "popular":
    default:
      products.sort(
        (a, b) =>
          Number(b.is_bestseller) - Number(a.is_bestseller) ||
          b.rating_avg * Math.max(1, b.review_count) - a.rating_avg * Math.max(1, a.review_count)
      );
      break;
  }

  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;
  const paginated = products.slice(offset, offset + limit);

  return NextResponse.json({
    products: paginated,
    total,
    page,
    limit,
    totalPages,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const short_description = String(body.short_description || "").trim();
  const description = String(body.description || "").trim();
  const price_pkr = Number(body.price_pkr || 0);
  const discount_price_pkr = body.discount_price_pkr ? Number(body.discount_price_pkr) : null;
  const category_slug = String(body.category_slug || "face-serums").trim();
  const skin_types = Array.isArray(body.skin_types) ? body.skin_types : ["Normal"];
  const ingredients = String(body.ingredients || "").trim();
  const benefits = Array.isArray(body.benefits) ? body.benefits : [];
  const how_to_use = String(body.how_to_use || "").trim();
  const size_label = String(body.size_label || "50 ml").trim();
  const stock_qty = Number(body.stock_qty ?? 20);
  const images = Array.isArray(body.images) && body.images.length > 0 ? body.images : ["/images/prod-serum.svg"];
  const is_bestseller = body.is_bestseller ? 1 : 0;
  const is_featured = body.is_featured ? 1 : 0;

  if (!name || !short_description || price_pkr <= 0) {
    return NextResponse.json({ error: "Name, short description, and valid price are required." }, { status: 400 });
  }

  const db = getDb();
  let slug = slugify(body.slug || name);
  const existing = db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
  if (existing) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const result = db
    .prepare(
      `INSERT INTO products (
        name, slug, short_description, description, price_pkr, discount_price_pkr,
        category_slug, skin_types, ingredients, benefits, how_to_use, size_label,
        stock_qty, images, is_bestseller, is_featured, rating_avg, review_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0)`
    )
    .run(
      name,
      slug,
      short_description,
      description || short_description,
      price_pkr,
      discount_price_pkr,
      category_slug,
      JSON.stringify(skin_types),
      ingredients,
      JSON.stringify(benefits),
      how_to_use,
      size_label,
      stock_qty,
      JSON.stringify(images),
      is_bestseller,
      is_featured
    );

  const created = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid) as unknown as ProductRow;
  return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const db = getDb();
  const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  const subtotal = Number(req.nextUrl.searchParams.get("subtotal") || 0);

  if (code) {
    const coupon = db
      .prepare("SELECT * FROM coupons WHERE code = ? AND is_active = 1")
      .get(code) as
      | {
          id: number;
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_order_pkr: number;
        }
      | undefined;

    if (!coupon) {
      return NextResponse.json({ valid: false, error: "Invalid or expired coupon code." }, { status: 404 });
    }
    if (subtotal < coupon.min_order_pkr) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order of Rs. ${coupon.min_order_pkr.toLocaleString("en-PK")} required for ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discount_type === "percent"
        ? Math.round((subtotal * coupon.discount_value) / 100)
        : Math.min(subtotal, coupon.discount_value);

    return NextResponse.json({
      valid: true,
      coupon,
      discountAmount,
    });
  }

  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const coupons = db.prepare("SELECT * FROM coupons ORDER BY id DESC").all();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const code = String(body.code || "").trim().toUpperCase();
  const discount_type = body.discount_type === "fixed" ? "fixed" : "percent";
  const discount_value = Number(body.discount_value || 0);
  const min_order_pkr = Number(body.min_order_pkr || 0);

  if (!code || discount_value <= 0) {
    return NextResponse.json({ error: "Valid coupon code and discount value required." }, { status: 400 });
  }

  const db = getDb();
  try {
    const res = db
      .prepare(
        "INSERT INTO coupons (code, discount_type, discount_value, min_order_pkr, is_active) VALUES (?, ?, ?, ?, 1)"
      )
      .run(code, discount_type, discount_value, min_order_pkr);
    const coupon = db.prepare("SELECT * FROM coupons WHERE id = ?").get(res.lastInsertRowid);
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Coupon code already exists." }, { status: 409 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const db = getDb();
  db.prepare("UPDATE coupons SET is_active = ? WHERE id = ?").run(
    body.is_active ? 1 : 0,
    Number(body.id)
  );
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number(req.nextUrl.searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM coupons WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}

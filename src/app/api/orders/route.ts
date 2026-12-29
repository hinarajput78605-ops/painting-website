import { NextRequest, NextResponse } from "next/server";
import { getDb, ProductRow, serializeProduct } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculateDeliveryFee } from "@/lib/format";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const orders =
    user.role === "admin"
      ? (db.prepare("SELECT * FROM orders ORDER BY id DESC").all() as Record<string, unknown>[])
      : (db
          .prepare("SELECT * FROM orders WHERE user_id = ? OR LOWER(email) = LOWER(?) ORDER BY id DESC")
          .all(user.id, user.email) as Record<string, unknown>[]);

  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  const enriched = orders.map((o) => ({
    ...o,
    items: getItems.all(Number(o.id)),
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  const body = await req.json();

  const customer_name = String(body.customer_name || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim();
  const address = String(body.address || "").trim();
  const city = String(body.city || "").trim();
  const postal_code = String(body.postal_code || "").trim();
  const order_notes = String(body.order_notes || "").trim();
  const payment_method = String(body.payment_method || "COD").trim();
  const coupon_code = String(body.coupon_code || "").trim().toUpperCase();
  const items = Array.isArray(body.items) ? body.items : [];

  if (!customer_name || !phone || !email || !address || !city) {
    return NextResponse.json(
      { error: "Please complete all required shipping fields." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const db = getDb();
  let subtotal_pkr = 0;
  const resolvedItems: Array<{
    product_id: number;
    product_name: string;
    product_image: string;
    unit_price_pkr: number;
    quantity: number;
    line_total_pkr: number;
  }> = [];

  for (const item of items) {
    const productId = Number(item.productId || item.id);
    const qty = Math.max(1, Math.min(20, Number(item.quantity || 1)));
    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(productId) as
      | ProductRow
      | undefined;

    if (!row) {
      return NextResponse.json({ error: `Product #${productId} no longer exists.` }, { status: 400 });
    }
    if (row.stock_qty < qty) {
      return NextResponse.json(
        { error: `Only ${row.stock_qty} unit(s) left in stock for ${row.name}.` },
        { status: 400 }
      );
    }

    const product = serializeProduct(row);
    const unitPrice = product.discount_price_pkr ?? product.price_pkr;
    const lineTotal = unitPrice * qty;
    subtotal_pkr += lineTotal;

    resolvedItems.push({
      product_id: product.id,
      product_name: product.name,
      product_image: product.images[0] || "/images/prod-serum.svg",
      unit_price_pkr: unitPrice,
      quantity: qty,
      line_total_pkr: lineTotal,
    });
  }

  let discount_pkr = 0;
  let appliedCoupon = "";
  if (coupon_code) {
    const coupon = db
      .prepare("SELECT * FROM coupons WHERE code = ? AND is_active = 1")
      .get(coupon_code) as
      | { id: number; discount_type: "percent" | "fixed"; discount_value: number; min_order_pkr: number }
      | undefined;
    if (coupon && subtotal_pkr >= coupon.min_order_pkr) {
      discount_pkr =
        coupon.discount_type === "percent"
          ? Math.round((subtotal_pkr * coupon.discount_value) / 100)
          : Math.min(subtotal_pkr, coupon.discount_value);
      appliedCoupon = coupon_code;
      db.prepare("UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?").run(coupon.id);
    }
  }

  const afterDiscount = Math.max(0, subtotal_pkr - discount_pkr);
  const delivery_fee_pkr = calculateDeliveryFee(afterDiscount);
  const total_pkr = afterDiscount + delivery_fee_pkr;

  const orderNumber = `SLN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const paymentStatus = payment_method === "Online Payment" ? "Paid" : "Pending";

  const orderRes = db
    .prepare(
      `INSERT INTO orders (
        order_number, user_id, customer_name, phone, email, address, city, postal_code,
        order_notes, payment_method, payment_status, order_status,
        subtotal_pkr, discount_pkr, delivery_fee_pkr, total_pkr, coupon_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?)`
    )
    .run(
      orderNumber,
      user ? user.id : null,
      customer_name,
      phone,
      email,
      address,
      city,
      postal_code,
      order_notes,
      payment_method,
      paymentStatus,
      subtotal_pkr,
      discount_pkr,
      delivery_fee_pkr,
      total_pkr,
      appliedCoupon
    );

  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price_pkr, quantity, line_total_pkr)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const decStock = db.prepare("UPDATE products SET stock_qty = MAX(0, stock_qty - ?) WHERE id = ?");

  for (const line of resolvedItems) {
    insertItem.run(
      orderRes.lastInsertRowid,
      line.product_id,
      line.product_name,
      line.product_image,
      line.unit_price_pkr,
      line.quantity,
      line.line_total_pkr
    );
    decStock.run(line.quantity, line.product_id);
  }

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderRes.lastInsertRowid);
  return NextResponse.json({ order, items: resolvedItems }, { status: 201 });
}

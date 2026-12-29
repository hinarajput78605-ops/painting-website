import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim().toUpperCase();
  const contact = req.nextUrl.searchParams.get("contact")?.trim().toLowerCase();

  if (!orderNumber) {
    return NextResponse.json({ error: "Please enter an order number." }, { status: 400 });
  }

  const db = getDb();
  const order = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = ?")
    .get(orderNumber) as Record<string, unknown> | undefined;

  if (!order) {
    return NextResponse.json({ error: "No order found with that order number." }, { status: 404 });
  }

  if (contact) {
    const emailMatch = String(order.email || "").toLowerCase() === contact;
    const phoneMatch = String(order.phone || "").replace(/\D/g, "").endsWith(contact.replace(/\D/g, ""));
    if (!emailMatch && !phoneMatch) {
      return NextResponse.json(
        { error: "Order number does not match the provided email or phone number." },
        { status: 403 }
      );
    }
  }

  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(Number(order.id));
  return NextResponse.json({
    order: {
      order_number: order.order_number,
      customer_name: order.customer_name,
      city: order.city,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      subtotal_pkr: order.subtotal_pkr,
      discount_pkr: order.discount_pkr,
      delivery_fee_pkr: order.delivery_fee_pkr,
      total_pkr: order.total_pkr,
      created_at: order.created_at,
      updated_at: order.updated_at,
      items,
    },
  });
}

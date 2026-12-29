import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();

  const revenueStats = db
    .prepare(
      `SELECT
        COUNT(*) as total_orders,
        COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN total_pkr ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END), 0) as pending_orders,
        COALESCE(SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END), 0) as delivered_orders
       FROM orders`
    )
    .get() as Record<string, number>;

  const productStats = db
    .prepare(
      `SELECT
        COUNT(*) as total_products,
        COALESCE(SUM(CASE WHEN stock_qty <= 10 THEN 1 ELSE 0 END), 0) as low_stock_count
       FROM products`
    )
    .get() as Record<string, number>;

  const customerCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get() as { c: number }
  ).c;

  const customers = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.default_city, u.created_at,
        (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id OR LOWER(o.email) = LOWER(u.email)) as order_count,
        (SELECT COALESCE(SUM(o.total_pkr), 0) FROM orders o WHERE (o.user_id = u.id OR LOWER(o.email) = LOWER(u.email)) AND o.order_status != 'Cancelled') as total_spent
       FROM users u
       WHERE u.role = 'customer'
       ORDER BY u.id DESC`
    )
    .all();

  const ordersByStatus = db
    .prepare("SELECT order_status, COUNT(*) as count, COALESCE(SUM(total_pkr), 0) as revenue FROM orders GROUP BY order_status")
    .all();

  const subscribersCount = (
    db.prepare("SELECT COUNT(*) as c FROM newsletter_subscribers").get() as { c: number }
  ).c;

  return NextResponse.json({
    metrics: {
      ...revenueStats,
      ...productStats,
      customer_count: customerCount,
      subscribers_count: subscribersCount,
    },
    customers,
    ordersByStatus,
  });
}

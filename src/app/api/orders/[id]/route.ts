import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  db.prepare(
    "UPDATE orders SET order_status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(
    body.order_status ?? existing.order_status,
    body.payment_status ?? existing.payment_status,
    Number(id)
  );

  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id));
  return NextResponse.json({ order: updated });
}

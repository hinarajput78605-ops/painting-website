import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const db = getDb();
  db.prepare(
    `UPDATE users SET
      full_name = ?,
      phone = ?,
      default_address = ?,
      default_city = ?,
      default_postal_code = ?
     WHERE id = ?`
  ).run(
    String(body.full_name ?? user.full_name).trim(),
    String(body.phone ?? user.phone).trim(),
    String(body.default_address ?? user.default_address).trim(),
    String(body.default_city ?? user.default_city).trim(),
    String(body.default_postal_code ?? user.default_postal_code).trim(),
    user.id
  );
  const updated = await getCurrentUser();
  return NextResponse.json({ user: updated });
}

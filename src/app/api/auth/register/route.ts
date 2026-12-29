import { NextRequest, NextResponse } from "next/server";
import { getDb, hashPassword } from "@/lib/db";
import { createSession, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const full_name = String(body.full_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");

  if (!full_name || !email || password.length < 6) {
    return NextResponse.json(
      { error: "Full name, valid email, and password (6+ characters) are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE LOWER(email) = ?").get(email);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const info = db
    .prepare(
      "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')"
    )
    .run(full_name, email, phone, hashPassword(password));

  const userId = Number(info.lastInsertRowid);
  const { token } = createSession(userId);

  const res = NextResponse.json(
    {
      user: {
        id: userId,
        full_name,
        email,
        phone,
        role: "customer",
        default_address: "",
        default_city: "",
        default_postal_code: "",
      },
    },
    { status: 201 }
  );

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}

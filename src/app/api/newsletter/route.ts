import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const db = getDb();
  try {
    db.prepare("INSERT INTO newsletter_subscribers (email) VALUES (?)").run(email);
    return NextResponse.json({
      success: true,
      message: "Welcome to Solène! Use code WELCOME10 for 10% off your first order.",
    });
  } catch {
    return NextResponse.json({
      success: true,
      message: "You're already subscribed! Enjoy 10% off with code WELCOME10.",
    });
  }
}

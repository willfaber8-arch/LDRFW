import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const MAX_ACCOUNTS = 2;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, password, inviteCode, timezone } = body as {
    name?: string;
    email?: string;
    password?: string;
    inviteCode?: string;
    timezone?: string;
  };

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const expectedInvite = process.env.INVITE_CODE;
  if (!expectedInvite) {
    return NextResponse.json(
      { error: "Signup isn't configured yet — no invite code is set on the server." },
      { status: 500 }
    );
  }
  if (inviteCode !== expectedInvite) {
    return NextResponse.json({ error: "That invite code isn't right." }, { status: 403 });
  }

  const existingCount = await prisma.user.count();
  if (existingCount >= MAX_ACCOUNTS) {
    return NextResponse.json(
      { error: "This app already has its two accounts set up." },
      { status: 403 }
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // First account in gets amber, the second gets ember, so the two of you
  // are never accidentally assigned the same accent color.
  const accentColor = existingCount === 0 ? "amber" : "ember";

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      timezone: timezone?.trim() || "UTC",
      accentColor,
    },
  });

  return NextResponse.json({ id: user.id, email: user.email });
}

export async function GET() {
  // Lets the signup page know whether an invite is even worth showing.
  const count = await prisma.user.count();
  return NextResponse.json({ spotsRemaining: Math.max(0, MAX_ACCOUNTS - count) });
}

import { NextResponse } from "next/server";
import {
  createSessionToken,
  PROVIDER_COOKIE_NAME,
  providerCookieOptions,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { User } from "@/models/user";

function bad(msg, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}

export async function POST(request) {
  if (!process.env.MONGODB_URI) {
    return bad("Database is not configured.", 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid JSON body.");
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!email || !email.includes("@")) {
    return bad("Enter a valid email address.");
  }
  if (password.length < 8) {
    return bad("Password must be at least 8 characters.");
  }

  try {
    await connectDB();
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Could not connect to database.",
      },
      { status: 503 },
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({
      email,
      name: name || undefined,
      passwordHash,
    });

    let sessionToken;
    try {
      sessionToken = await createSessionToken({
        id: String(user._id),
        email: user.email,
        name: user.name ?? "",
      });
    } catch (e) {
      await User.deleteOne({ _id: user._id });
      return bad(
        e instanceof Error ? e.message : "Auth is not configured.",
        503,
      );
    }

    const res = NextResponse.json({
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name ?? "",
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
    res.cookies.set(PROVIDER_COOKIE_NAME, "0", providerCookieOptions());
    return res;
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === 11000) {
      return bad("An account with this email already exists.", 409);
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Signup failed." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import {
  createSessionToken,
  PROVIDER_COOKIE_NAME,
  providerCookieOptions,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/password";
import { getWorkerProfileForUserId } from "@/lib/worker-for-user";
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

  if (!email || !password) {
    return bad("Email and password are required.");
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

  const user = await User.findOne({ email }).select("+passwordHash").exec();
  if (!user?.passwordHash) {
    return bad("Invalid email or password.", 401);
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return bad("Invalid email or password.", 401);
  }

  let sessionToken;
  try {
    sessionToken = await createSessionToken({
      id: String(user._id),
      email: user.email,
      name: user.name ?? "",
    });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Auth is not configured.", 503);
  }

  const providerProfile = await getWorkerProfileForUserId(String(user._id));
  const isProvider = !!providerProfile;

  const res = NextResponse.json({
    user: {
      id: String(user._id),
      email: user.email,
      name: user.name ?? "",
    },
  });
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
  res.cookies.set(
    PROVIDER_COOKIE_NAME,
    isProvider ? "1" : "0",
    providerCookieOptions(),
  );
  return res;
}

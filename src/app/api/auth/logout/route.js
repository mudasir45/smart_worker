import { NextResponse } from "next/server";
import { PROVIDER_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/auth";

const clear = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 0,
};

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", clear);
  res.cookies.set(PROVIDER_COOKIE_NAME, "", clear);
  return res;
}

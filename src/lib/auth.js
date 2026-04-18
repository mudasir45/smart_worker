import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const COOKIE = "wb_session";

function getSecretBytes() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) return null;
  return new TextEncoder().encode(s);
}

function requireSecret() {
  const b = getSecretBytes();
  if (!b) {
    throw new Error("Set AUTH_SECRET in .env.local (at least 16 characters).");
  }
  return b;
}

/**
 * @param {{ id: string, email: string, name?: string }} user
 */
export async function createSessionToken(user) {
  const secret = requireSecret();
  const name = user.name ?? "";
  return new SignJWT({ email: user.email, name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/**
 * @returns {Promise<{ user: { id: string, email: string, name: string } } | null>}
 */
export async function getSession() {
  let token;
  try {
    const store = await cookies();
    token = store.get(COOKIE)?.value;
  } catch {
    return null;
  }
  if (!token) return null;
  const secret = getSecretBytes();
  if (!secret) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const id = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const name = typeof payload.name === "string" ? payload.name : "";
    if (!id || !email) return null;
    return { user: { id, email, name } };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export const PROVIDER_COOKIE_NAME = "wb_provider";

export function providerCookieOptions() {
  return sessionCookieOptions();
}

export { COOKIE as SESSION_COOKIE_NAME };

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import { getStudio, type Studio } from "@/lib/store";

const COOKIE = "cuentiva_session";
const LEGACY_COOKIE = "extracta_session";

function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Falta AUTH_SECRET.");
  }
  return "cuadre-dev-secret-change-me";
}

export { localLoginAllowed } from "@/lib/auth-local";

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function encodeSession(studioId: string) {
  const payload = Buffer.from(JSON.stringify({ studioId, iat: Date.now() })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { studioId?: string };
    return data.studioId ?? null;
  } catch {
    return null;
  }
}

export async function getSessionStudio(): Promise<Studio | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? jar.get(LEGACY_COOKIE)?.value;
  const studioId = decodeSession(token);
  if (!studioId) return null;
  return getStudio(studioId);
}

function cookieBase() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
  };
}

export function sessionCookie(studioId: string) {
  return {
    name: COOKIE,
    value: encodeSession(studioId),
    ...cookieBase(),
    maxAge: 60 * 60 * 24 * 30,
  };
}

export function clearSessionCookie() {
  return {
    name: COOKIE,
    value: "",
    ...cookieBase(),
    maxAge: 0,
  };
}

export function clearLegacySessionCookie() {
  return {
    name: LEGACY_COOKIE,
    value: "",
    ...cookieBase(),
    maxAge: 0,
  };
}

export function serializeSessionCookie(cookie: { name: string; value: string; path: string; maxAge: number }) {
  return `${cookie.name}=${cookie.value}; Path=${cookie.path}; Max-Age=${cookie.maxAge}; HttpOnly; SameSite=Lax`;
}

export function googleEnabled() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

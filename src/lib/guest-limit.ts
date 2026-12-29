import { createHmac, timingSafeEqual } from "node:crypto";

import type { StatementKind } from "@/lib/types";

export const GUEST_CONVERT_LIMIT = 2;
export const GUEST_COOKIE = "cuentiva_guest_convert";
export const GUEST_LIMIT_MESSAGE =
  "Sin entrar podés convertir 2 extractos de cuenta y 2 resúmenes de tarjeta. El tercero pide ingresar.";

export type GuestUsage = {
  cuenta: number;
  tarjeta: number;
};

function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Falta AUTH_SECRET.");
  }
  return "cuadre-dev-secret-change-me";
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function emptyGuestUsage(): GuestUsage {
  return { cuenta: 0, tarjeta: 0 };
}

export function encodeGuestUsage(usage: GuestUsage) {
  const payload = Buffer.from(JSON.stringify(normalizeGuestUsage(usage))).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function parseGuestUsage(token: string | undefined): GuestUsage {
  if (!token) return emptyGuestUsage();
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return emptyGuestUsage();
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return emptyGuestUsage();
  try {
    return normalizeGuestUsage(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<GuestUsage>);
  } catch {
    return emptyGuestUsage();
  }
}

export function guestWouldExceed(usage: GuestUsage, kind: StatementKind, count: number) {
  return usage[kind] + count > GUEST_CONVERT_LIMIT;
}

export function addGuestUsage(usage: GuestUsage, kind: StatementKind, count: number): GuestUsage {
  return normalizeGuestUsage({ ...usage, [kind]: usage[kind] + count });
}

export function remainingGuestUsage(usage: GuestUsage): GuestUsage {
  return {
    cuenta: Math.max(0, GUEST_CONVERT_LIMIT - usage.cuenta),
    tarjeta: Math.max(0, GUEST_CONVERT_LIMIT - usage.tarjeta),
  };
}

export function guestCookie(usage: GuestUsage) {
  return {
    name: GUEST_COOKIE,
    value: encodeGuestUsage(usage),
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

function normalizeGuestUsage(usage: Partial<GuestUsage> | null | undefined): GuestUsage {
  return {
    cuenta: clampCount(usage?.cuenta),
    tarjeta: clampCount(usage?.tarjeta),
  };
}

function clampCount(value: unknown) {
  const count = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(count) || count < 0) return 0;
  return Math.min(GUEST_CONVERT_LIMIT, Math.floor(count));
}

import { clearLegacySessionCookie, clearSessionCookie, serializeSessionCookie } from "@/lib/session";

export async function POST() {
  const response = Response.json({ ok: true });
  response.headers.append("Set-Cookie", serializeSessionCookie(clearSessionCookie()));
  response.headers.append("Set-Cookie", serializeSessionCookie(clearLegacySessionCookie()));
  return response;
}

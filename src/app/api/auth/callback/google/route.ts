import { NextResponse } from "next/server";

import { clearLegacySessionCookie, googleEnabled, sessionCookie } from "@/lib/session";
import { upsertStudio } from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!googleEnabled() || !code) {
    return Response.redirect(new URL("/entrar?error=google", url.origin));
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${url.origin}/api/auth/callback/google`,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    return Response.redirect(new URL("/entrar?error=google", url.origin));
  }

  const tokens = (await tokenResponse.json()) as { access_token?: string };
  if (!tokens.access_token) {
    return Response.redirect(new URL("/entrar?error=google", url.origin));
  }

  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  const profile = (await profileResponse.json()) as { email?: string; name?: string; picture?: string };
  if (!profile.email) {
    return Response.redirect(new URL("/entrar?error=google", url.origin));
  }

  const studio = await upsertStudio({
    email: profile.email,
    name: profile.name || profile.email,
    picture: profile.picture ?? null,
  });

  const cookie = sessionCookie(studio.id);
  const response = NextResponse.redirect(new URL("/estudio", url.origin));
  response.cookies.set(cookie.name, cookie.value, {
    path: cookie.path,
    maxAge: cookie.maxAge,
    httpOnly: cookie.httpOnly,
    sameSite: cookie.sameSite,
  });
  const legacy = clearLegacySessionCookie();
  response.cookies.set(legacy.name, legacy.value, {
    path: legacy.path,
    maxAge: legacy.maxAge,
    httpOnly: legacy.httpOnly,
    sameSite: legacy.sameSite,
  });
  return response;
}

import { googleEnabled } from "@/lib/session";

export async function GET(request: Request) {
  if (!googleEnabled()) {
    return Response.redirect(new URL("/entrar?error=google", request.url));
  }

  const origin = new URL(request.url).origin;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${origin}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
  });

  return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

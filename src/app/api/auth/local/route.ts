import { clearLegacySessionCookie, googleEnabled, serializeSessionCookie, sessionCookie } from "@/lib/session";
import { upsertStudio } from "@/lib/store";

export async function POST(request: Request) {
  if (googleEnabled() && process.env.NODE_ENV === "production") {
    return Response.json({ error: "Usá el ingreso con Google." }, { status: 400 });
  }

  const body = (await request.json()) as { name?: string; email?: string };
  const email = body.email?.trim().toLowerCase();
  const name = body.name?.trim() || "Estudio Cuentiva";
  if (!email || !email.includes("@")) {
    return Response.json({ error: "Ingresá un mail válido." }, { status: 400 });
  }

  const studio = await upsertStudio({ email, name });
  const response = Response.json({ ok: true, studio });
  response.headers.append("Set-Cookie", serializeSessionCookie(sessionCookie(studio.id)));
  response.headers.append("Set-Cookie", serializeSessionCookie(clearLegacySessionCookie()));
  return response;
}

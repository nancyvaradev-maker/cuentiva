import { readStudioLogo, saveStudioLogo } from "@/lib/logo";
import { getSessionStudio } from "@/lib/session";

export async function GET() {
  const studio = await getSessionStudio();
  if (!studio?.logoExt) return new Response("No hay logo.", { status: 404 });
  const logo = await readStudioLogo(studio.id, studio.logoExt);
  if (!logo) return new Response("No hay logo.", { status: 404 });
  return new Response(new Uint8Array(logo.bytes), {
    headers: { "Content-Type": logo.type, "Cache-Control": "private, max-age=60" },
  });
}

export async function POST(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("logo");
  if (!(file instanceof File)) return Response.json({ error: "Subí el logo del estudio." }, { status: 400 });

  const saved = await saveStudioLogo(studio.id, file, studio.logoExt);
  if (!saved.ok) return Response.json({ error: saved.error }, { status: 400 });
  return Response.json({ ok: true, logoUrl: "/api/studio/logo" });
}

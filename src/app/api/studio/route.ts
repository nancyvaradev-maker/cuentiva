import { normalizeCuit } from "@/lib/fields";
import { getSessionStudio } from "@/lib/session";
import { getUsage, remainingCredits, TRIAL_CONVERSIONS, updateStudio } from "@/lib/store";

export async function GET() {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  const usage = await getUsage(studio.id);
  return Response.json({
    studio,
    usage,
    credits: await remainingCredits(studio),
    trialLimit: TRIAL_CONVERSIONS,
    logoUrl: studio.logoExt ? "/api/studio/logo" : null,
  });
}

export async function PATCH(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const body = (await request.json()) as { name?: string; cuit?: string };
  const name = body.name?.trim();
  if (!name) return Response.json({ error: "Poné el nombre del estudio." }, { status: 400 });

  const cuit = normalizeCuit(body.cuit);
  if (cuit === "invalid") return Response.json({ error: "El CUIT tiene que tener 11 dígitos." }, { status: 400 });

  const updated = await updateStudio(studio.id, { name, cuit });
  return Response.json({ studio: updated });
}

import { getSessionStudio } from "@/lib/session";
import { setStudioPlan } from "@/lib/store";
import type { PlanId } from "@/lib/types";

const PLANS: PlanId[] = ["freelance", "estudio", "cowork"];

export async function POST(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const body = (await request.json()) as { plan?: PlanId };
  if (!body.plan || !PLANS.includes(body.plan)) {
    return Response.json({ error: "Elegí un plan para estudios." }, { status: 400 });
  }

  const updated = await setStudioPlan(studio.id, body.plan);
  return Response.json({ ok: true, studio: updated });
}

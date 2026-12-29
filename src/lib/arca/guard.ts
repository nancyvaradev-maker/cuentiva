import { ARCA_LOCKED_MESSAGE, arcaModulesOpen } from "@/lib/arca/access";
import { getSessionStudio } from "@/lib/session";
import { hasCowork, type Studio } from "@/lib/store";

export async function requireCoworkStudio(): Promise<Studio | Response> {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  if (!hasCowork(studio.plan)) {
    return Response.json({ error: "Facturación y VEPs no están habilitados en este plan." }, { status: 403 });
  }
  if (!arcaModulesOpen()) {
    return Response.json({ error: ARCA_LOCKED_MESSAGE }, { status: 403 });
  }
  return studio;
}

export function isStudio(value: Studio | Response): value is Studio {
  return !(value instanceof Response);
}

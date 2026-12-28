import { intakeStudioFiles } from "@/lib/intake";
import { getClient, getStudio, hasPortal } from "@/lib/store";
import type { StatementKind } from "@/lib/types";

export async function GET(_request: Request, context: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await context.params;
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Este enlace no existe." }, { status: 404 });
  const studio = await getStudio(client.studioId);
  if (!studio || !hasPortal(studio.plan)) {
    return Response.json({ error: "El portal de este estudio no está activo." }, { status: 403 });
  }
  return Response.json({
    clientName: client.name,
    studioName: studio.name,
    logoUrl: studio.logoExt ? `/api/portal/${client.id}/logo` : null,
  });
}

export async function POST(request: Request, context: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await context.params;
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Este enlace no existe." }, { status: 404 });
  const studio = await getStudio(client.studioId);
  if (!studio || !hasPortal(studio.plan)) {
    return Response.json({ error: "El portal de este estudio no está activo." }, { status: 403 });
  }

  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((item): item is File => item instanceof File);
    const kind: StatementKind = form.get("kind") === "tarjeta" ? "tarjeta" : "cuenta";
    const result = await intakeStudioFiles({
      studio,
      clientId: client.id,
      source: "portal",
      files,
      kind,
    });
    if (!result.ok && !result.partial) return Response.json(result, { status: 400 });
    return Response.json(result);
  } catch {
    return Response.json({ ok: false, error: "No pude leer el envío. Subí el PDF de nuevo." }, { status: 400 });
  }
}

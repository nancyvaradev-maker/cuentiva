import { summarizeUpload } from "@/lib/controls";
import { intakeStudioFiles } from "@/lib/intake";
import { getSessionStudio } from "@/lib/session";
import { getClientForStudio, hasPortal, listClients, listUploads } from "@/lib/store";
import type { StatementKind } from "@/lib/types";

export async function GET() {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const [uploads, clients] = await Promise.all([listUploads(studio.id), listClients(studio.id)]);
  const names = new Map(clients.map((client) => [client.id, client.name]));

  return Response.json({
    portal: hasPortal(studio.plan),
    uploads: uploads.map((upload) => {
      const controls = summarizeUpload(upload);
      return {
        id: upload.id,
        filename: upload.filename,
        kind: upload.kind,
        source: upload.source,
        status: upload.status,
        error: upload.error,
        createdAt: upload.createdAt,
        clientId: upload.clientId,
        clientName: upload.clientId ? (names.get(upload.clientId) ?? "Cliente") : "Carga del estudio",
        bankLabel: upload.statements[0]?.bankLabel ?? null,
        cardLabel: upload.statements[0]?.cardLabel ?? null,
        movements: controls.movements,
        controls,
      };
    }),
  });
}

export async function POST(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  if (!hasPortal(studio.plan)) {
    return Response.json({ error: "La bandeja se habilita con los planes para estudios." }, { status: 403 });
  }

  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((item): item is File => item instanceof File);
    const kind: StatementKind = form.get("kind") === "tarjeta" ? "tarjeta" : "cuenta";
    const clientId = String(form.get("clientId") ?? "").trim();
    if (clientId) {
      const client = await getClientForStudio(studio.id, clientId);
      if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });
    }

    const result = await intakeStudioFiles({
      studio,
      clientId: clientId || null,
      source: "manual",
      files,
      kind,
    });
    if (!result.ok && !result.partial) return Response.json(result, { status: 400 });
    return Response.json(result);
  } catch {
    return Response.json({ ok: false, error: "No pude leer el envío. Subí el PDF de nuevo." }, { status: 400 });
  }
}

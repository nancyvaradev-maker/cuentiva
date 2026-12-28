import { summarizeUpload } from "@/lib/controls";
import { getSessionStudio } from "@/lib/session";
import { deleteClient, getClientForStudio, hasPortal, listUploads } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ clientId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const { clientId } = await context.params;
  const client = await getClientForStudio(studio.id, clientId);
  if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });

  const uploads = (await listUploads(studio.id, client.id)).map((upload) => {
    const controls = summarizeUpload(upload);
    return {
      id: upload.id,
      filename: upload.filename,
      kind: upload.kind,
      status: upload.status,
      error: upload.error,
      createdAt: upload.createdAt,
      bankLabel: upload.statements[0]?.bankLabel ?? null,
      cardLabel: upload.statements[0]?.cardLabel ?? null,
      movements: controls.movements,
      controls,
    };
  });

  return Response.json({ client, uploads });
}

export async function DELETE(_request: Request, context: { params: Promise<{ clientId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  if (!hasPortal(studio.plan)) {
    return Response.json({ error: "El portal de clientes se habilita con los planes para estudios." }, { status: 403 });
  }

  const { clientId } = await context.params;
  const deleted = await deleteClient(studio.id, clientId);
  if (!deleted) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });
  return Response.json({ ok: true });
}

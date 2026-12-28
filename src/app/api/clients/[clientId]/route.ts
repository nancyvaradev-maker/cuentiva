import { summarizeUpload } from "@/lib/controls";
import { getSessionStudio } from "@/lib/session";
import { getClientForStudio, listUploads } from "@/lib/store";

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

import { summarizeUpload } from "@/lib/controls";
import { assignAccount, countMatchingMovements } from "@/lib/imputations";
import { getSessionStudio } from "@/lib/session";
import { getClient, getClientForStudio, getUpload, saveImputation, updateUploadStatements } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ uploadId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const { uploadId } = await context.params;
  const upload = await getUpload(studio.id, uploadId);
  if (!upload) return Response.json({ error: "No encontré ese archivo." }, { status: 404 });

  const client = upload.clientId ? await getClient(upload.clientId) : null;
  return Response.json({
    upload: {
      ...upload,
      clientName: client?.name ?? "Carga del estudio",
      controls: summarizeUpload(upload),
    },
  });
}

export async function PATCH(request: Request, context: { params: Promise<{ uploadId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const { uploadId } = await context.params;
  const upload = await getUpload(studio.id, uploadId);
  if (!upload || upload.status !== "ok") {
    return Response.json({ error: "No encontré ese archivo." }, { status: 404 });
  }

  const body = (await request.json()) as {
    description?: string;
    account?: string;
    scope?: "file" | "client" | "studio";
    pattern?: string;
  };
  const description = body.description?.trim();
  const account = body.account?.trim();
  const pattern = (body.pattern ?? description)?.trim();
  const scope = body.scope ?? "file";
  if (!description || !account) {
    return Response.json({ error: "Completá la descripción y la cuenta." }, { status: 400 });
  }
  if (scope === "client" && !upload.clientId) {
    return Response.json({ error: "Este archivo no está asignado a un cliente." }, { status: 400 });
  }
  if (scope === "client" && upload.clientId) {
    const client = await getClientForStudio(studio.id, upload.clientId);
    if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });
  }

  const statements = assignAccount(upload.statements, description, account);
  await updateUploadStatements(studio.id, upload.id, statements);
  if (scope === "studio" && pattern) await saveImputation(studio.id, pattern, account, null);
  if (scope === "client" && pattern && upload.clientId) {
    await saveImputation(studio.id, pattern, account, upload.clientId);
  }

  return Response.json({
    ok: true,
    statements,
    matches: pattern ? countMatchingMovements(upload.statements, pattern) : 0,
  });
}

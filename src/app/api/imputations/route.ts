import { getSessionStudio } from "@/lib/session";
import { deleteImputation, getClientForStudio, listClients, listImputations, saveImputation } from "@/lib/store";

export async function GET() {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  const [imputations, clients] = await Promise.all([listImputations(studio.id), listClients(studio.id)]);
  const names = new Map(clients.map((client) => [client.id, client.name]));
  return Response.json({
    clients: clients.map((client) => ({ id: client.id, name: client.name })),
    imputations: imputations.map((item) => ({
      ...item,
      clientName: item.clientId ? (names.get(item.clientId) ?? "Cliente") : null,
    })),
  });
}

export async function POST(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const body = (await request.json()) as { pattern?: string; account?: string; clientId?: string | null };
  const pattern = body.pattern?.trim();
  const account = body.account?.trim();
  const clientId = body.clientId?.trim() || null;
  if (!pattern || !account) {
    return Response.json({ error: "Completá la descripción y la cuenta." }, { status: 400 });
  }
  if (clientId) {
    const client = await getClientForStudio(studio.id, clientId);
    if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });
  }

  const imputation = await saveImputation(studio.id, pattern, account, clientId);
  return Response.json({ imputation });
}

export async function DELETE(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return Response.json({ error: "Falta la imputación." }, { status: 400 });

  const deleted = await deleteImputation(studio.id, id);
  if (!deleted) return Response.json({ error: "No encontré esa imputación." }, { status: 404 });
  return Response.json({ ok: true });
}

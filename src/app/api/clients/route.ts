import { normalizeCuit, normalizeEmail } from "@/lib/fields";
import { getSessionStudio } from "@/lib/session";
import { createClient, hasPortal, listClients } from "@/lib/store";

export async function GET() {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  return Response.json({ clients: await listClients(studio.id), portal: hasPortal(studio.plan) });
}

export async function POST(request: Request) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });
  if (!hasPortal(studio.plan)) {
    return Response.json({ error: "El portal de clientes se habilita con los planes para estudios." }, { status: 403 });
  }

  const body = (await request.json()) as { name?: string; cuit?: string; email?: string };
  const name = body.name?.trim();
  if (!name) return Response.json({ error: "Poné el nombre del cliente." }, { status: 400 });

  const cuit = normalizeCuit(body.cuit);
  if (cuit === "invalid") return Response.json({ error: "El CUIT tiene que tener 11 dígitos." }, { status: 400 });
  const email = normalizeEmail(body.email);
  if (email === "invalid") return Response.json({ error: "Revisá el correo del cliente." }, { status: 400 });

  const client = await createClient(studio.id, { name, cuit, email });
  return Response.json({ client });
}

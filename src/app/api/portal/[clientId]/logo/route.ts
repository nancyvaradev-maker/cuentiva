import { readStudioLogo } from "@/lib/logo";
import { getClient, getStudio, hasPortal } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await context.params;
  const client = await getClient(clientId);
  if (!client) return new Response("No encontrado.", { status: 404 });
  const studio = await getStudio(client.studioId);
  if (!studio || !hasPortal(studio.plan) || !studio.logoExt) {
    return new Response("No hay logo.", { status: 404 });
  }
  const logo = await readStudioLogo(studio.id, studio.logoExt);
  if (!logo) return new Response("No hay logo.", { status: 404 });
  return new Response(new Uint8Array(logo.bytes), {
    headers: { "Content-Type": logo.type, "Cache-Control": "public, max-age=60" },
  });
}

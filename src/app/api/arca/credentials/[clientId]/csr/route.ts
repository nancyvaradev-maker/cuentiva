import { arcaEnvironment } from "@/lib/arca/env";
import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { getCredential } from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ clientId: string }> }) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  const { clientId } = await context.params;
  const client = await getClientForStudio(studio.id, clientId);
  if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });

  const credential = await getCredential(studio.id, clientId, arcaEnvironment());
  if (!credential) return Response.json({ error: "Todavía no hay un CSR para este cliente." }, { status: 404 });

  return new Response(credential.csr_pem, {
    headers: {
      "Content-Type": "application/pkcs10",
      "Content-Disposition": `attachment; filename="cuentiva-${clientId}.csr"`,
    },
  });
}

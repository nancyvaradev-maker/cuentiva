import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { updateVep } from "@/lib/billing-store";

export async function PATCH(request: Request, context: { params: Promise<{ vepId: string }> }) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  const { vepId } = await context.params;
  const body = (await request.json()) as {
    nroVep?: string;
    fechaExpiracion?: string;
    status?: "generated" | "paid";
  };

  const nroVep = body.nroVep?.replace(/\D/g, "");
  if (body.status === "generated" && !nroVep) {
    return Response.json({ error: "Cargá el número de VEP que dio ARCA." }, { status: 400 });
  }

  const vep = await updateVep(studio.id, vepId, {
    nroVep: nroVep || undefined,
    fechaExpiracion: body.fechaExpiracion?.trim() || undefined,
    status: body.status,
  });
  if (!vep) return Response.json({ error: "No encontré ese VEP." }, { status: 404 });
  return Response.json({ vep });
}

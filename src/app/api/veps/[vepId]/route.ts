import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { getVep, updateVep } from "@/lib/billing-store";

export async function PATCH(request: Request, context: { params: Promise<{ vepId: string }> }) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  const { vepId } = await context.params;
  const current = await getVep(studio.id, vepId);
  if (!current) return Response.json({ error: "No encontré ese VEP." }, { status: 404 });

  const body = (await request.json()) as {
    nroVep?: string;
    fechaExpiracion?: string;
    vencimientoVolante?: string;
    status?: "generated_externally" | "payment_informed" | "generated" | "paid";
  };

  const nroVep = body.nroVep?.replace(/\D/g, "") || current.nroVep || "";
  const wantsGenerated = body.status === "generated_externally" || body.status === "generated";
  const wantsPaid = body.status === "payment_informed" || body.status === "paid";
  if ((wantsGenerated || wantsPaid) && !nroVep) {
    return Response.json({ error: "Cargá el número de VEP que dio ARCA." }, { status: 400 });
  }

  const vep = await updateVep(studio.id, vepId, {
    nroVep: nroVep || undefined,
    fechaExpiracion: body.fechaExpiracion?.trim() || undefined,
    vencimientoVolante: body.vencimientoVolante?.trim() || undefined,
    status: wantsPaid ? "payment_informed" : wantsGenerated ? "generated_externally" : undefined,
    notes: wantsPaid
      ? "Pago informado por el estudio. Cuentiva no confirma el pago en ARCA."
      : wantsGenerated
        ? "Número cargado por el estudio. El VEP se generó fuera de Cuentiva."
        : undefined,
  });
  if (!vep) return Response.json({ error: "No encontré ese VEP." }, { status: 404 });
  return Response.json({ vep });
}

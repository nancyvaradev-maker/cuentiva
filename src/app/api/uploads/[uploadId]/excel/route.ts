import { buildExcel } from "@/lib/excel";
import { getSessionStudio } from "@/lib/session";
import { getUpload } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ uploadId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) return Response.json({ error: "Tenés que entrar al estudio." }, { status: 401 });

  const { uploadId } = await context.params;
  const upload = await getUpload(studio.id, uploadId);
  if (!upload || upload.status !== "ok") {
    return Response.json({ error: "No encontré ese Excel." }, { status: 404 });
  }

  const excel = await buildExcel(upload.statements);
  const filename = upload.kind === "tarjeta" ? "resumen-tarjeta-cuentiva.xlsx" : "extracto-cuentiva.xlsx";
  return new Response(new Uint8Array(excel), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

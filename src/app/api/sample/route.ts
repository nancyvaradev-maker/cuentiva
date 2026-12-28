import { demoAccountStatement } from "@/lib/demo-data";
import { buildExcel } from "@/lib/excel";
import { buildSampleCardPdf, buildSampleStatementPdf, buildUnsupportedPdf } from "@/lib/sample-pdf";

export async function GET(request: Request) {
  const kind = new URL(request.url).searchParams.get("kind");

  if (kind === "excel") {
    const excel = await buildExcel([demoAccountStatement]);
    return new Response(Uint8Array.from(excel), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="cuentiva-ejemplo.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  }

  const unsupported = kind === "unsupported";
  const card = kind === "tarjeta";
  const bytes = unsupported
    ? await buildUnsupportedPdf()
    : card
      ? await buildSampleCardPdf()
      : await buildSampleStatementPdf();
  const filename = unsupported
    ? "cuentiva-no-soportado.pdf"
    : card
      ? "cuentiva-ejemplo-tarjeta.pdf"
      : "cuentiva-ejemplo-galicia.pdf";

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

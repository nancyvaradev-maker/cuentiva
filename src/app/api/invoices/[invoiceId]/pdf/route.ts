import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { buildInvoicePdf } from "@/lib/arca/invoice-pdf";
import { getInvoice } from "@/lib/billing-store";

export async function GET(_request: Request, context: { params: Promise<{ invoiceId: string }> }) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  const { invoiceId } = await context.params;
  const invoice = await getInvoice(studio.id, invoiceId);
  if (!invoice) return Response.json({ error: "No encontré esa factura." }, { status: 404 });
  if (invoice.status !== "authorized") {
    return Response.json({ error: "El PDF sale solo cuando ARCA autorizó el comprobante." }, { status: 409 });
  }

  try {
    const pdf = await buildInvoicePdf(invoice);
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cuentiva-${invoice.cbteTipo}-${invoice.cbteNro}.pdf"`,
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "No pude armar el PDF." },
      { status: 400 },
    );
  }
}

import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { issueInvoice, type InvoiceInput } from "@/lib/arca/issue";
import { listInvoices } from "@/lib/billing-store";

export async function GET() {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  return Response.json({ invoices: await listInvoices(studio.id) });
}

export async function POST(request: Request) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  const body = (await request.json()) as InvoiceInput & { items?: InvoiceInput[] };
  const items = body.items?.length ? body.items : [body];
  const results = [];

  for (const item of items) {
    results.push(await issueInvoice(studio.id, item));
  }

  const failed = results.filter((item) => !item.ok).length;
  return Response.json(
    { results, invoices: await listInvoices(studio.id) },
    { status: failed && failed === results.length ? 400 : 200 },
  );
}

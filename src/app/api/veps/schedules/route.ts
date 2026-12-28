import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { parseAmount, PAYMENT_ENTITIES, VEP_TAXES } from "@/lib/arca/money";
import { createSchedule, listSchedules } from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

export async function POST(request: Request) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  const body = (await request.json()) as {
    clientId?: string;
    impuesto?: number;
    importe?: string | number;
    entidadPago?: number;
    dayOfMonth?: number;
  };
  const clientId = body.clientId?.trim();
  if (!clientId) return Response.json({ error: "Elegí un cliente." }, { status: 400 });
  const client = await getClientForStudio(studio.id, clientId);
  if (!client?.cuit) return Response.json({ error: "El cliente necesita CUIT." }, { status: 400 });

  const tax = VEP_TAXES.find((item) => item.id === Number(body.impuesto));
  const entity = PAYMENT_ENTITIES.find((item) => item.id === Number(body.entidadPago ?? 1001));
  const importe = parseAmount(body.importe);
  const day = Number(body.dayOfMonth);
  if (!tax) return Response.json({ error: "Elegí el impuesto." }, { status: 400 });
  if (!entity) return Response.json({ error: "Elegí la entidad de pago." }, { status: 400 });
  if (!importe) return Response.json({ error: "El importe tiene que ser mayor a 0." }, { status: 400 });
  if (!Number.isInteger(day) || day < 1 || day > 28) {
    return Response.json({ error: "El día tiene que estar entre 1 y 28." }, { status: 400 });
  }

  const schedule = await createSchedule({
    studioId: studio.id,
    clientId: client.id,
    impuesto: tax.id,
    impuestoLabel: tax.label,
    importe,
    entidadPago: entity.id,
    dayOfMonth: day,
  });
  return Response.json({ schedule, schedules: await listSchedules(studio.id) });
}

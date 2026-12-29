import { currentPeriodAr } from "@/lib/arca/env";
import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { parseAmount, PAYMENT_ENTITIES, VEP_TAXES } from "@/lib/arca/money";
import { createVep, listSchedules, listVeps, markSchedulePeriod } from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

const MANUAL_NOTE =
  "Este registro no genera un VEP en ARCA ni efectúa un pago. Generalo en Presentación de DDJJ y Pagos y cargá el número acá.";

export async function GET() {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  return Response.json({
    veps: await listVeps(studio.id),
    schedules: await listSchedules(studio.id),
    period: currentPeriodAr(),
  });
}

export async function POST(request: Request) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  const body = (await request.json()) as {
    action?: "create" | "from-schedules";
    clientId?: string;
    impuesto?: number;
    concepto?: string;
    subconcepto?: string;
    periodo?: string;
    importe?: string | number;
    entidadPago?: number;
    vencimientoObligacion?: string;
    vencimientoVolante?: string;
  };

  if (body.action === "from-schedules") {
    const period = currentPeriodAr();
    const schedules = (await listSchedules(studio.id)).filter((item) => item.active && item.lastPeriod !== period);
    const created = [];
    for (const schedule of schedules) {
      const client = await getClientForStudio(studio.id, schedule.clientId);
      if (!client?.cuit) continue;
      created.push(
        await createVep({
          studioId: studio.id,
          clientId: client.id,
          cuit: client.cuit,
          impuesto: schedule.impuesto,
          impuestoLabel: schedule.impuestoLabel,
          concepto: null,
          subconcepto: null,
          periodo: period,
          importe: schedule.importe,
          entidadPago: schedule.entidadPago,
          vencimientoObligacion: null,
          vencimientoVolante: null,
          notes: `Recordatorio del día ${schedule.dayOfMonth}. ${MANUAL_NOTE}`,
        }),
      );
      await markSchedulePeriod(studio.id, schedule.id, period);
    }
    return Response.json({ created, veps: await listVeps(studio.id), schedules: await listSchedules(studio.id) });
  }

  const clientId = body.clientId?.trim();
  if (!clientId) return Response.json({ error: "Elegí un cliente." }, { status: 400 });
  const client = await getClientForStudio(studio.id, clientId);
  if (!client?.cuit) return Response.json({ error: "El cliente necesita CUIT para armar el VEP." }, { status: 400 });

  const tax = VEP_TAXES.find((item) => item.id === Number(body.impuesto));
  const entity = PAYMENT_ENTITIES.find((item) => item.id === Number(body.entidadPago ?? 1001));
  const importe = parseAmount(body.importe);
  const periodo = (body.periodo ?? currentPeriodAr()).replace(/\D/g, "");
  if (!tax) return Response.json({ error: "Elegí el impuesto." }, { status: 400 });
  if (!entity) return Response.json({ error: "Elegí la entidad de pago." }, { status: 400 });
  if (!importe) return Response.json({ error: "El importe tiene que ser mayor a 0." }, { status: 400 });
  if (!/^\d{6}$/.test(periodo)) return Response.json({ error: "El período tiene que ser AAAAMM." }, { status: 400 });

  const vep = await createVep({
    studioId: studio.id,
    clientId: client.id,
    cuit: client.cuit,
    impuesto: tax.id,
    impuestoLabel: tax.label,
    concepto: body.concepto?.trim() || null,
    subconcepto: body.subconcepto?.trim() || null,
    periodo,
    importe,
    entidadPago: entity.id,
    vencimientoObligacion: body.vencimientoObligacion?.trim() || null,
    vencimientoVolante: body.vencimientoVolante?.trim() || null,
    notes: MANUAL_NOTE,
  });
  return Response.json({ vep, veps: await listVeps(studio.id) });
}

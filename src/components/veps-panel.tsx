"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { HelpTip } from "@/components/help-tip";
import { PAYMENT_ENTITIES, VEP_TAXES } from "@/lib/arca/money";

type ClientOption = { id: string; name: string; cuit: string | null };
type Vep = {
  id: string;
  clientId: string;
  cuit: string;
  impuestoLabel: string;
  concepto: string | null;
  subconcepto: string | null;
  periodo: string;
  importe: number;
  entidadPago: number;
  nroVep: string | null;
  vencimientoObligacion: string | null;
  vencimientoVolante: string | null;
  status: string;
  notes: string | null;
};
type Schedule = {
  id: string;
  clientId: string;
  impuestoLabel: string;
  importe: number;
  dayOfMonth: number;
  lastPeriod: string | null;
};

const STATUS_LABEL: Record<string, string> = {
  prepared: "Preparado",
  ready: "Preparado",
  generated_externally: "Generado externamente",
  generated: "Generado externamente",
  payment_informed: "Pago informado por el estudio",
  paid: "Pago informado por el estudio",
};

export function VepsPanel({ enabled }: { enabled: boolean }) {
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [veps, setVeps] = useState<Vep[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [period, setPeriod] = useState("");
  const [clientId, setClientId] = useState("");
  const [impuesto, setImpuesto] = useState(30);
  const [concepto, setConcepto] = useState("");
  const [subconcepto, setSubconcepto] = useState("");
  const [importe, setImporte] = useState("");
  const [entidadPago, setEntidadPago] = useState(1001);
  const [vencimientoObligacion, setVencimientoObligacion] = useState("");
  const [vencimientoVolante, setVencimientoVolante] = useState("");
  const [dayOfMonth, setDayOfMonth] = useState("5");
  const [nroById, setNroById] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const clientName = useMemo(() => Object.fromEntries(clients.map((client) => [client.id, client.name])), [clients]);
  const entityName = useMemo(() => Object.fromEntries(PAYMENT_ENTITIES.map((item) => [item.id, item.label])), []);

  async function load() {
    const [clientsRes, vepsRes] = await Promise.all([fetch("/api/clients"), fetch("/api/veps")]);
    const clientsData = (await clientsRes.json()) as { clients?: ClientOption[] };
    const vepsData = (await vepsRes.json()) as { veps?: Vep[]; schedules?: Schedule[]; period?: string; error?: string };
    if (!vepsRes.ok) throw new Error(vepsData.error ?? "No pude leer los VEPs.");
    setClients(clientsData.clients ?? []);
    setVeps(vepsData.veps ?? []);
    setSchedules(vepsData.schedules ?? []);
    setPeriod(vepsData.period ?? "");
    if (!clientId && clientsData.clients?.[0]) setClientId(clientsData.clients[0].id);
  }

  useEffect(() => {
    if (!enabled) return;
    void Promise.all([fetch("/api/clients"), fetch("/api/veps")])
      .then(async ([clientsRes, vepsRes]) => {
        const clientsData = (await clientsRes.json()) as { clients?: ClientOption[] };
        const vepsData = (await vepsRes.json()) as {
          veps?: Vep[];
          schedules?: Schedule[];
          period?: string;
          error?: string;
        };
        if (!vepsRes.ok) {
          setError(vepsData.error ?? "No pude leer los VEPs.");
          return;
        }
        setClients(clientsData.clients ?? []);
        setVeps(vepsData.veps ?? []);
        setSchedules(vepsData.schedules ?? []);
        setPeriod(vepsData.period ?? "");
        setClientId((current) => current || clientsData.clients?.[0]?.id || "");
      })
      .catch(() => setError("No pude cargar los VEPs."));
  }, [enabled]);

  async function createVep(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/veps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId,
        impuesto,
        concepto,
        subconcepto,
        periodo: period,
        importe,
        entidadPago,
        vencimientoObligacion,
        vencimientoVolante,
      }),
    });
    const data = (await response.json()) as { error?: string; veps?: Vep[] };
    if (!response.ok) {
      setError(data.error ?? "No pude preparar el VEP.");
      return;
    }
    setVeps(data.veps ?? []);
    setImporte("");
    setNotice("Quedó preparado. Generalo en ARCA y cargá el número acá. Este registro no genera el VEP ni paga.");
  }

  async function createSchedule(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/veps/schedules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, impuesto, importe, entidadPago, dayOfMonth: Number(dayOfMonth) }),
    });
    const data = (await response.json()) as { error?: string; schedules?: Schedule[] };
    if (!response.ok) {
      setError(data.error ?? "No pude guardar la programación.");
      return;
    }
    setSchedules(data.schedules ?? []);
    setNotice("Quedó el recordatorio. El día indicado, prepará los registros del mes. Eso no genera el VEP en ARCA.");
  }

  async function buildMonth() {
    setError(null);
    const response = await fetch("/api/veps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "from-schedules" }),
    });
    const data = (await response.json()) as { error?: string; veps?: Vep[]; schedules?: Schedule[]; created?: Vep[] };
    if (!response.ok) {
      setError(data.error ?? "No pude preparar los registros del mes.");
      return;
    }
    setVeps(data.veps ?? []);
    setSchedules(data.schedules ?? []);
    const count = data.created?.length ?? 0;
    setNotice(
      count === 1
        ? `1 registro del período ${period} quedó preparado. Todavía hay que generarlo en ARCA.`
        : `${count} registros del período ${period} quedaron preparados. Todavía hay que generarlos en ARCA.`,
    );
  }

  async function saveNumber(vepId: string) {
    setError(null);
    const response = await fetch(`/api/veps/${vepId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nroVep: nroById[vepId], status: "generated_externally" }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "No pude guardar el número.");
      return;
    }
    await load();
  }

  async function markPaid(vepId: string) {
    const response = await fetch(`/api/veps/${vepId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "payment_informed" }),
    });
    if (response.ok) await load();
  }

  if (!enabled) {
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <p className="text-ink/75">Facturación y VEPs no están habilitados en este plan.</p>
        <Link href="/precios" className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Ver condiciones
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2 rounded-3xl border border-line bg-white p-5 text-sm text-ink/70">
        <p>
          Este registro no genera un VEP en ARCA ni efectúa un pago. Cuentiva guarda CUIT, impuesto, período e importe.
          El número lo asigna ARCA en Presentación de DDJJ y Pagos. El pago lo informa el estudio; Cuentiva no lo
          confirma en ARCA.
        </p>
        <HelpTip text="La preparación es manual. No hay generación automática ni confirmación oficial del pago." />
      </div>

      <form onSubmit={createVep} className="grid gap-3 rounded-3xl border border-line bg-white p-5 md:grid-cols-2">
        <label className="text-sm">
          Cliente
          <select value={clientId} onChange={(event) => setClientId(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2">
            <option value="">Elegí un cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} {client.cuit ? `· ${client.cuit}` : "· sin CUIT"}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Impuesto
          <select value={impuesto} onChange={(event) => setImpuesto(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-line px-3 py-2">
            {VEP_TAXES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <input value={concepto} onChange={(event) => setConcepto(event.target.value)} placeholder="Concepto, si corresponde" className="rounded-xl border border-line px-3 py-2" />
        <input value={subconcepto} onChange={(event) => setSubconcepto(event.target.value)} placeholder="Subconcepto, si corresponde" className="rounded-xl border border-line px-3 py-2" />
        <input value={period} onChange={(event) => setPeriod(event.target.value)} placeholder="Período AAAAMM" className="rounded-xl border border-line px-3 py-2" />
        <input value={importe} onChange={(event) => setImporte(event.target.value)} placeholder="Importe" className="rounded-xl border border-line px-3 py-2" />
        <input value={vencimientoObligacion} onChange={(event) => setVencimientoObligacion(event.target.value)} placeholder="Vencimiento de la obligación" className="rounded-xl border border-line px-3 py-2" />
        <input value={vencimientoVolante} onChange={(event) => setVencimientoVolante(event.target.value)} placeholder="Vencimiento del volante" className="rounded-xl border border-line px-3 py-2" />
        <select value={entidadPago} onChange={(event) => setEntidadPago(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2">
          {PAYMENT_ENTITIES.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
        <button type="submit" className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Preparar VEP
        </button>
      </form>

      <form onSubmit={createSchedule} className="grid gap-3 rounded-3xl border border-line bg-white p-5 md:grid-cols-2">
        <p className="md:col-span-2 text-sm text-ink/70">
          El recordatorio mensual usa el mismo cliente, impuesto e importe. Crear el registro no genera el volante.
        </p>
        <input value={dayOfMonth} onChange={(event) => setDayOfMonth(event.target.value)} placeholder="Día del mes" className="rounded-xl border border-line px-3 py-2" />
        <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm">
          Programar recordatorio
        </button>
        <button type="button" onClick={() => void buildMonth()} className="rounded-full border border-line px-4 py-2 text-sm md:col-span-2">
          Preparar registros del mes
        </button>
      </form>

      {error ? <p className="text-sm text-warn">{error}</p> : null}
      {notice ? <p className="text-sm text-ok">{notice}</p> : null}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Programados</h2>
        {schedules.length === 0 ? <p className="text-sm text-ink/65">No hay recordatorios.</p> : null}
        {schedules.map((schedule) => (
          <p key={schedule.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
            {clientName[schedule.clientId] ?? schedule.clientId} · {schedule.impuestoLabel} · ${schedule.importe.toFixed(2)} · día {schedule.dayOfMonth}
            {schedule.lastPeriod ? ` · último ${schedule.lastPeriod}` : ""}
          </p>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">VEPs</h2>
        {veps.length === 0 ? <p className="text-sm text-ink/65">Todavía no hay VEPs preparados.</p> : null}
        {veps.map((vep) => (
          <article key={vep.id} className="rounded-2xl border border-line bg-white p-4">
            <p className="font-medium">
              {clientName[vep.clientId] ?? vep.clientId} · {vep.impuestoLabel} {vep.periodo} · ${vep.importe.toFixed(2)}
            </p>
            <p className="mt-1 text-sm text-ink/65">
              CUIT {vep.cuit} · {entityName[vep.entidadPago] ?? vep.entidadPago} · {STATUS_LABEL[vep.status] ?? vep.status}
              {vep.nroVep ? ` · nro ${vep.nroVep}` : ""}
            </p>
            {vep.concepto || vep.vencimientoObligacion || vep.vencimientoVolante ? (
              <p className="mt-1 text-sm text-ink/65">
                {[vep.concepto, vep.subconcepto, vep.vencimientoObligacion ? `obligación ${vep.vencimientoObligacion}` : null, vep.vencimientoVolante ? `volante ${vep.vencimientoVolante}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            {vep.status === "prepared" || vep.status === "ready" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  value={nroById[vep.id] ?? ""}
                  onChange={(event) => setNroById((current) => ({ ...current, [vep.id]: event.target.value }))}
                  placeholder="Número de VEP"
                  className="rounded-xl border border-line px-3 py-2 text-sm"
                />
                <button type="button" onClick={() => void saveNumber(vep.id)} className="rounded-full border border-line px-3 py-1.5 text-sm">
                  Guardar número
                </button>
              </div>
            ) : null}
            {vep.status === "generated_externally" || vep.status === "generated" ? (
              <button type="button" onClick={() => void markPaid(vep.id)} className="mt-3 rounded-full border border-line px-3 py-1.5 text-sm">
                Informar pago del estudio
              </button>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

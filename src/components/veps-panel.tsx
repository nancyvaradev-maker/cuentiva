"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { BillingPopup, type BillingPopupState } from "@/components/billing-popup";
import { HelpTip } from "@/components/help-tip";
import { parseAmount, PAYMENT_ENTITIES, VEP_TAXES } from "@/lib/arca/money";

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

const primaryBtn =
  "inline-flex cursor-pointer items-center justify-center rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-ink hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-violet-deep disabled:hover:shadow-none disabled:active:scale-100";
const secondaryBtn =
  "inline-flex cursor-pointer items-center justify-center rounded-full border border-line bg-white px-4 py-2 text-sm transition duration-150 hover:border-violet hover:bg-paper active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:bg-white disabled:active:scale-100";
const fieldClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2 transition duration-150 hover:border-violet focus:border-violet-deep focus:outline-none";

function periodDigits(value: string) {
  return value.replace(/\D/g, "");
}

function validPeriod(value: string) {
  const periodo = periodDigits(value);
  if (!/^\d{6}$/.test(periodo)) return false;
  const month = Number(periodo.slice(4, 6));
  return month >= 1 && month <= 12;
}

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
  const [busy, setBusy] = useState(false);
  const [popup, setPopup] = useState<BillingPopupState | null>(null);

  const selectedClient = clients.find((client) => client.id === clientId);
  const clientName = useMemo(() => Object.fromEntries(clients.map((client) => [client.id, client.name])), [clients]);
  const entityName = useMemo(() => Object.fromEntries(PAYMENT_ENTITIES.map((item) => [item.id, item.label])), []);

  function showError(message: string, title = "No se pudo completar") {
    setPopup({ kind: "error", title, message });
  }

  function showOk(title: string, message: string) {
    setPopup({ kind: "ok", title, message });
  }

  function requireClient() {
    if (!clientId) {
      showError("Elegí un cliente.");
      return false;
    }
    if (!selectedClient?.cuit) {
      showError("El cliente necesita CUIT para armar el VEP.");
      return false;
    }
    return true;
  }

  async function load() {
    const [clientsRes, vepsRes] = await Promise.all([fetch("/api/clients"), fetch("/api/veps")]);
    const clientsData = (await clientsRes.json()) as { clients?: ClientOption[] };
    const vepsData = (await vepsRes.json()) as { veps?: Vep[]; schedules?: Schedule[]; period?: string; error?: string };
    if (!vepsRes.ok) throw new Error(vepsData.error ?? "No pude leer los VEPs.");
    setClients(clientsData.clients ?? []);
    setVeps(vepsData.veps ?? []);
    setSchedules(vepsData.schedules ?? []);
    setPeriod((current) => current || vepsData.period || "");
    if (!clientId) {
      const preferred = clientsData.clients?.find((client) => client.cuit) ?? clientsData.clients?.[0];
      if (preferred) setClientId(preferred.id);
    }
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
          showError(vepsData.error ?? "No pude leer los VEPs.");
          return;
        }
        setClients(clientsData.clients ?? []);
        setVeps(vepsData.veps ?? []);
        setSchedules(vepsData.schedules ?? []);
        setPeriod(vepsData.period ?? "");
        setClientId(
          (current) => current || clientsData.clients?.find((client) => client.cuit)?.id || clientsData.clients?.[0]?.id || "",
        );
      })
      .catch(() => showError("No pude cargar los VEPs."));
  }, [enabled]);

  async function createVep(event: React.FormEvent) {
    event.preventDefault();
    if (!requireClient()) return;
    if (!validPeriod(period)) {
      showError("El período tiene que ser AAAAMM, con un mes entre 01 y 12.");
      return;
    }
    if (!parseAmount(importe)) {
      showError("El importe tiene que ser mayor a 0.");
      return;
    }
    setBusy(true);
    try {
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
        showError(data.error ?? "No pude preparar el VEP.");
        return;
      }
      setVeps(data.veps ?? []);
      setImporte("");
      showOk(
        "VEP preparado",
        "Quedó el registro. Generalo en ARCA y cargá el número acá. Cuentiva no genera el VEP ni paga.",
      );
    } catch {
      showError("No pude preparar el VEP. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function createSchedule(event: React.FormEvent) {
    event.preventDefault();
    if (!requireClient()) return;
    if (!parseAmount(importe)) {
      showError("El importe tiene que ser mayor a 0.");
      return;
    }
    const day = Number(dayOfMonth);
    if (!Number.isInteger(day) || day < 1 || day > 28) {
      showError("El día tiene que estar entre 1 y 28.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/veps/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, impuesto, importe, entidadPago, dayOfMonth: day }),
      });
      const data = (await response.json()) as { error?: string; schedules?: Schedule[] };
      if (!response.ok) {
        showError(data.error ?? "No pude guardar la programación.");
        return;
      }
      setSchedules(data.schedules ?? []);
      showOk(
        "Recordatorio guardado",
        "El día indicado, prepará los registros del mes. Eso no genera el VEP en ARCA.",
      );
    } catch {
      showError("No pude guardar el recordatorio. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function buildMonth() {
    setBusy(true);
    try {
      const response = await fetch("/api/veps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "from-schedules" }),
      });
      const data = (await response.json()) as { error?: string; veps?: Vep[]; schedules?: Schedule[]; created?: Vep[] };
      if (!response.ok) {
        showError(data.error ?? "No pude preparar los registros del mes.");
        return;
      }
      setVeps(data.veps ?? []);
      setSchedules(data.schedules ?? []);
      const count = data.created?.length ?? 0;
      if (!count) {
        showError("No hay recordatorios pendientes para este mes.");
        return;
      }
      showOk(
        "Registros del mes preparados",
        count === 1
          ? `1 registro del período ${period} quedó preparado. Todavía hay que generarlo en ARCA.`
          : `${count} registros del período ${period} quedaron preparados. Todavía hay que generarlos en ARCA.`,
      );
    } catch {
      showError("No pude preparar los registros del mes. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function saveNumber(vepId: string) {
    const nroVep = (nroById[vepId] ?? "").replace(/\D/g, "");
    if (!nroVep) {
      showError("Cargá el número de VEP que dio ARCA.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/veps/${vepId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nroVep, status: "generated_externally" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        showError(data.error ?? "No pude guardar el número.");
        return;
      }
      await load();
      showOk("Número guardado", "El VEP quedó como generado externamente. Cuentiva no lo emitió ni lo pagó.");
    } catch {
      showError("No pude guardar el número. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function requestPaid(vepId: string) {
    setPopup({
      kind: "confirm",
      title: "¿Informar el pago?",
      message: "Esto deja constancia del estudio. Cuentiva no confirma el pago en ARCA.",
      confirmLabel: "Informar pago",
      onConfirm: () => {
        setPopup(null);
        void markPaid(vepId);
      },
    });
  }

  async function markPaid(vepId: string) {
    setBusy(true);
    try {
      const response = await fetch(`/api/veps/${vepId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "payment_informed" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        showError(data.error ?? "No pude informar el pago.");
        return;
      }
      await load();
      showOk("Pago informado", "Quedó como pago informado por el estudio. Eso no es una confirmación de ARCA.");
    } catch {
      showError("No pude informar el pago. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  if (!enabled) {
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <p className="text-ink/75">Facturación y VEPs no están habilitados en este plan.</p>
        <Link href="/precios" className={`${primaryBtn} mt-4`}>
          Ver condiciones
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BillingPopup popup={popup} onClose={() => setPopup(null)} />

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
          <select
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            className={`mt-1 ${fieldClass}`}
          >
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
          <select
            value={impuesto}
            onChange={(event) => setImpuesto(Number(event.target.value))}
            className={`mt-1 ${fieldClass}`}
          >
            {VEP_TAXES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <input
          value={concepto}
          onChange={(event) => setConcepto(event.target.value)}
          placeholder="Concepto, si corresponde"
          className={fieldClass}
        />
        <input
          value={subconcepto}
          onChange={(event) => setSubconcepto(event.target.value)}
          placeholder="Subconcepto, si corresponde"
          className={fieldClass}
        />
        <input
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          placeholder="Período AAAAMM"
          className={fieldClass}
        />
        <input
          value={importe}
          onChange={(event) => setImporte(event.target.value)}
          placeholder="Importe"
          className={fieldClass}
        />
        <input
          value={vencimientoObligacion}
          onChange={(event) => setVencimientoObligacion(event.target.value)}
          placeholder="Vencimiento de la obligación"
          className={fieldClass}
        />
        <input
          value={vencimientoVolante}
          onChange={(event) => setVencimientoVolante(event.target.value)}
          placeholder="Vencimiento del volante"
          className={fieldClass}
        />
        <select
          value={entidadPago}
          onChange={(event) => setEntidadPago(Number(event.target.value))}
          className={fieldClass}
        >
          {PAYMENT_ENTITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? "Trabajando…" : "Preparar VEP"}
        </button>
      </form>

      <form onSubmit={createSchedule} className="grid gap-3 rounded-3xl border border-line bg-white p-5 md:grid-cols-2">
        <p className="md:col-span-2 text-sm text-ink/70">
          El recordatorio mensual usa el mismo cliente, impuesto e importe. Crear el registro no genera el volante.
        </p>
        <input
          value={dayOfMonth}
          onChange={(event) => setDayOfMonth(event.target.value)}
          placeholder="Día del mes"
          className={fieldClass}
        />
        <button type="submit" disabled={busy} className={secondaryBtn}>
          Programar recordatorio
        </button>
        <button type="button" disabled={busy} onClick={() => void buildMonth()} className={`${secondaryBtn} md:col-span-2`}>
          Preparar registros del mes
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Programados</h2>
        {schedules.length === 0 ? <p className="text-sm text-ink/65">No hay recordatorios.</p> : null}
        {schedules.map((schedule) => (
          <p key={schedule.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
            {clientName[schedule.clientId] ?? schedule.clientId} · {schedule.impuestoLabel} · ${schedule.importe.toFixed(2)} ·
            día {schedule.dayOfMonth}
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
                {[
                  vep.concepto,
                  vep.subconcepto,
                  vep.vencimientoObligacion ? `obligación ${vep.vencimientoObligacion}` : null,
                  vep.vencimientoVolante ? `volante ${vep.vencimientoVolante}` : null,
                ]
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
                  className={`${fieldClass} max-w-xs`}
                />
                <button type="button" disabled={busy} onClick={() => void saveNumber(vep.id)} className={secondaryBtn}>
                  Guardar número
                </button>
              </div>
            ) : null}
            {vep.status === "generated_externally" || vep.status === "generated" ? (
              <button type="button" disabled={busy} onClick={() => requestPaid(vep.id)} className={`${secondaryBtn} mt-3`}>
                Informar pago del estudio
              </button>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

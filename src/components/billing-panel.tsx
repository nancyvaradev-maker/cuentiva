"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { BillingPopup, type BillingPopupState } from "@/components/billing-popup";
import { HelpTip } from "@/components/help-tip";
import { DOC_TYPES, INVOICE_TYPES, IVA_CONDITIONS, IVA_RATES } from "@/lib/arca/money";

type ClientOption = { id: string; name: string; cuit: string | null };
type Credential = {
  clientId: string;
  alias: string;
  puntoVenta: number | null;
  hasCertificate: boolean;
  certExpiresAt: string | null;
  status: string;
  lastError: string | null;
};
type Invoice = {
  id: string;
  clientId: string;
  issuerName: string | null;
  issuerCuit: string | null;
  cbteTipo: number;
  cbteNro: number | null;
  docNro: string;
  receptorNombre: string | null;
  impTotal: number;
  cae: string | null;
  status: string;
  arcaError: string | null;
  environment: string;
  createdAt: string;
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Borrador",
  processing: "En proceso",
  authorized: "Autorizado",
  rejected: "Rechazado",
  unknown: "Resultado por confirmar",
  error: "Rechazado",
};

const primaryBtn =
  "inline-flex cursor-pointer items-center justify-center rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-ink hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-violet-deep disabled:hover:shadow-none disabled:active:scale-100";
const secondaryBtn =
  "inline-flex cursor-pointer items-center justify-center rounded-full border border-line bg-white px-4 py-2 text-sm transition duration-150 hover:border-violet hover:bg-paper active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:bg-white disabled:active:scale-100";
const fieldClass =
  "mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 transition duration-150 hover:border-violet focus:border-violet-deep focus:outline-none";

export function BillingPanel({ enabled }: { enabled: boolean }) {
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [environment, setEnvironment] = useState("homo");
  const [arcaStatus, setArcaStatus] = useState<string | null>(null);
  const [clientId, setClientId] = useState("");
  const [certificate, setCertificate] = useState("");
  const [puntoVenta, setPuntoVenta] = useState("1");
  const [cbteTipo, setCbteTipo] = useState(11);
  const [concepto, setConcepto] = useState(2);
  const [docTipo, setDocTipo] = useState(80);
  const [docNro, setDocNro] = useState("");
  const [receptorNombre, setReceptorNombre] = useState("");
  const [condicion, setCondicion] = useState(5);
  const [neto, setNeto] = useState("");
  const [ivaId, setIvaId] = useState(5);
  const [batch, setBatch] = useState("");
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [popup, setPopup] = useState<BillingPopupState | null>(null);

  const selected = credentials.find((item) => item.clientId === clientId);
  const selectedClient = clients.find((item) => item.id === clientId);
  const clientName = useMemo(() => {
    return Object.fromEntries(clients.map((client) => [client.id, client.name]));
  }, [clients]);
  const homo = environment !== "prod";

  function showError(message: string, title = "No se pudo completar") {
    setPopup({ kind: "error", title, message });
  }

  function showOk(title: string, message: string) {
    setPopup({ kind: "ok", title, message });
  }

  async function load() {
    const [clientsRes, credsRes, invoicesRes] = await Promise.all([
      fetch("/api/clients"),
      fetch("/api/arca/credentials"),
      fetch("/api/invoices"),
    ]);
    const clientsData = (await clientsRes.json()) as { clients?: ClientOption[] };
    const credsData = (await credsRes.json()) as { credentials?: Credential[]; environment?: string; error?: string };
    const invoicesData = (await invoicesRes.json()) as { invoices?: Invoice[]; error?: string };
    if (!credsRes.ok) throw new Error(credsData.error ?? "No pude leer los certificados.");
    setClients(clientsData.clients ?? []);
    setCredentials(credsData.credentials ?? []);
    setEnvironment(credsData.environment ?? "homo");
    setInvoices(invoicesData.invoices ?? []);
    if (!clientId) {
      const preferred = clientsData.clients?.find((client) => client.cuit) ?? clientsData.clients?.[0];
      if (preferred) setClientId(preferred.id);
    }
  }

  useEffect(() => {
    if (!enabled) return;
    void Promise.all([fetch("/api/clients"), fetch("/api/arca/credentials"), fetch("/api/invoices"), fetch("/api/arca/status")])
      .then(async ([clientsRes, credsRes, invoicesRes, statusRes]) => {
        const clientsData = (await clientsRes.json()) as { clients?: ClientOption[] };
        const credsData = (await credsRes.json()) as { credentials?: Credential[]; environment?: string; error?: string };
        const invoicesData = (await invoicesRes.json()) as { invoices?: Invoice[]; error?: string };
        const statusData = (await statusRes.json()) as {
          dummy?: { appServer: string; dbServer: string; authServer: string };
          error?: string;
        };
        if (!credsRes.ok) {
          showError(credsData.error ?? "No pude leer los certificados.");
          return;
        }
        setClients(clientsData.clients ?? []);
        setCredentials(credsData.credentials ?? []);
        setEnvironment(credsData.environment ?? "homo");
        setInvoices(invoicesData.invoices ?? []);
        setClientId((current) => current || clientsData.clients?.find((client) => client.cuit)?.id || clientsData.clients?.[0]?.id || "");
        if (!statusRes.ok) {
          setArcaStatus(statusData.error ?? "ARCA no respondió.");
          return;
        }
        const envLabel = (credsData.environment ?? "homo") === "prod" ? "Producción" : "Homologación";
        setArcaStatus(
          `${envLabel}: app ${statusData.dummy?.appServer}, base ${statusData.dummy?.dbServer}, auth ${statusData.dummy?.authServer}`,
        );
      })
      .catch(() => showError("No pude cargar facturación."));
  }, [enabled]);

  useEffect(() => {
    if (selected?.puntoVenta) setPuntoVenta(String(selected.puntoVenta));
  }, [selected?.puntoVenta, clientId]);

  async function postCredential(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    try {
      const response = await fetch("/api/arca/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, clientId, puntoVenta: Number(puntoVenta), ...extra }),
      });
      const data = (await response.json()) as { error?: string; lastFacturaC?: number };
      if (!response.ok) {
        showError(data.error ?? "No pude completar el paso.");
        return;
      }
      if (action === "test") {
        showOk(
          "Conexión correcta",
          `El certificado autenticó y consultó la última factura C: ${data.lastFacturaC ?? 0}. Eso todavía no emite un comprobante.`,
        );
      }
      if (action === "csr") {
        showOk(
          "CSR generado",
          homo
            ? "Descargalo y subilo a WSASS de ARCA. Después autorizá wsfe para ese alias."
            : "Descargalo y usalo para pedir el certificado de producción en ARCA.",
        );
      }
      if (action === "certificate") {
        setCertificate("");
        showOk("Certificado guardado", "Todavía falta probar la conexión antes de emitir.");
      }
      if (action === "punto-venta") {
        showOk("Punto de venta guardado", `Quedó el punto de venta ${puntoVenta} para este cliente.`);
      }
      await load();
    } catch {
      showError("No pude completar el paso. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function requestCsr() {
    if (selected?.hasCertificate) {
      setPopup({
        kind: "confirm",
        title: "¿Generar un CSR nuevo?",
        message: "Si generás otro CSR, el certificado actual deja de servir. Vas a tener que pedir uno nuevo en ARCA.",
        confirmLabel: "Generar CSR nuevo",
        onConfirm: () => {
          setPopup(null);
          void postCredential("csr");
        },
      });
      return;
    }
    void postCredential("csr");
  }

  function startReview() {
    if (!selectedClient?.cuit) {
      showError("El cliente emisor necesita CUIT.");
      return;
    }
    if (!selected?.hasCertificate || !selected.puntoVenta) {
      showError("Antes de emitir, cargá el certificado y el punto de venta, y probá la conexión.");
      return;
    }
    if (!neto.trim() || Number(neto.replace(",", ".")) <= 0) {
      showError("El importe neto tiene que ser mayor a 0.");
      return;
    }
    if (docTipo !== 99 && docNro.replace(/\D/g, "").length < 7) {
      showError("Revisá el documento del receptor.");
      return;
    }
    setReview(true);
  }

  async function issue(items: Record<string, unknown>[]) {
    setBusy(true);
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items.length === 1 ? items[0] : { items }),
      });
      const data = (await response.json()) as {
        error?: string;
        results?: { ok: boolean; error?: string }[];
        invoices?: Invoice[];
      };
      if (data.invoices) setInvoices(data.invoices);
      const failed = data.results?.filter((item) => !item.ok) ?? [];
      if (!response.ok || failed.length) {
        showError(failed[0]?.error ?? data.error ?? "ARCA no autorizó la factura.", "ARCA no autorizó");
        return;
      }
      showOk(
        items.length === 1 ? "Factura autorizada" : "Lote autorizado",
        homo
          ? items.length === 1
            ? "ARCA autorizó la factura de prueba. No es un comprobante fiscal de producción."
            : `${items.length} facturas de prueba autorizadas. No son comprobantes fiscales de producción.`
          : items.length === 1
            ? "ARCA autorizó la factura."
            : `${items.length} facturas autorizadas.`,
      );
      setNeto("");
      setBatch("");
      setReview(false);
    } catch {
      showError("No pude pedir el CAE. Probá de nuevo.", "ARCA no autorizó");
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

  const missing = [
    !selectedClient?.cuit ? "CUIT del emisor" : null,
    !selected?.hasCertificate ? "certificado" : null,
    !selected?.puntoVenta ? "punto de venta" : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <BillingPopup popup={popup} onClose={() => setPopup(null)} />

      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm font-medium text-warn">
          {homo ? "Prueba: no es un comprobante fiscal de producción" : "Ambiente de producción"}
        </p>
        <p className="mt-2 text-sm text-ink/70">
          Ambiente {homo ? "homologación" : "producción"}
          {arcaStatus ? `. ${arcaStatus}` : ""}
        </p>
      </div>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-xl font-semibold">Cómo probarlo</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink/75">
          <li>Elegí el cliente emisor. Tiene que tener CUIT.</li>
          <li>Generá el CSR y descargalo.</li>
          <li>
            {homo
              ? "En ARCA, el titular entra a WSASS, crea el certificado de homologación y autoriza wsfe."
              : "En ARCA, el titular crea el certificado de producción y autoriza wsfe."}
          </li>
          <li>Pegá el certificado, guardá el punto de venta y probá la conexión.</li>
          <li>Recién después revisá la factura y pedí el CAE.</li>
        </ol>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          Certificado del cliente
          <HelpTip
            text={
              homo
                ? "Cuentiva genera la clave y el CSR. El certificado de homologación lo emite ARCA y se pega acá."
                : "Cuentiva genera la clave y el CSR. El certificado de producción lo emite ARCA y se pega acá."
            }
          />
        </h2>
        <p className="mt-2 text-sm text-ink/70">
          El emisor es el cliente elegido, no el mail del estudio. Cuentiva genera la clave y el CSR. El certificado lo
          emite ARCA. La clave privada queda cifrada.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            Cliente emisor
            <select value={clientId} onChange={(event) => setClientId(event.target.value)} className={fieldClass}>
              <option value="">Elegí un cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} {client.cuit ? `· ${client.cuit}` : "· sin CUIT"}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Punto de venta
            <input
              value={puntoVenta}
              onChange={(event) => setPuntoVenta(event.target.value)}
              placeholder="Punto de venta"
              className={fieldClass}
            />
          </label>
        </div>
        <p className="mt-3 text-sm text-ink/65">
          {selected
            ? `Estado: ${selected.hasCertificate ? "certificado cargado" : "falta el certificado"} · alias ${selected.alias}${
                selected.puntoVenta ? ` · PV ${selected.puntoVenta}` : " · falta punto de venta"
              }${selected.certExpiresAt ? ` · vence ${selected.certExpiresAt.slice(0, 10)}` : ""}`
            : "Todavía no hay CSR para este cliente."}
        </p>
        {missing.length ? (
          <p className="mt-2 text-sm text-warn">Falta {missing.join(", ")} para pedir un CAE.</p>
        ) : (
          <p className="mt-2 text-sm text-ink/65">
            Hay certificado y punto de venta. Probá la conexión antes de emitir. Cargar el archivo no alcanza para marcar
            listo.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={!clientId || busy} onClick={requestCsr} className={primaryBtn}>
            {busy ? "Trabajando…" : "Generar CSR"}
          </button>
          {selected ? (
            <a href={`/api/arca/credentials/${clientId}/csr`} className={secondaryBtn}>
              Descargar CSR
            </a>
          ) : null}
          <button
            type="button"
            disabled={!clientId || !selected || busy}
            onClick={() => void postCredential("punto-venta")}
            className={secondaryBtn}
          >
            Guardar punto de venta
          </button>
          <button
            type="button"
            disabled={!selected?.hasCertificate || busy}
            onClick={() => void postCredential("test")}
            className={secondaryBtn}
          >
            Probar conexión
          </button>
        </div>
        <textarea
          value={certificate}
          onChange={(event) => setCertificate(event.target.value)}
          placeholder="Pegá el certificado de ARCA"
          className="mt-4 min-h-32 w-full rounded-xl border border-line px-3 py-2 font-mono text-xs transition duration-150 hover:border-violet focus:border-violet-deep focus:outline-none"
        />
        <button
          type="button"
          disabled={!clientId || !certificate || busy}
          onClick={() => void postCredential("certificate", { certificate })}
          className={`${secondaryBtn} mt-3`}
        >
          Guardar certificado
        </button>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          Emitir factura
          <HelpTip
            text={
              homo
                ? "La emisión usa el certificado del cliente en homologación de ARCA. Todavía no genera comprobantes reales."
                : "La emisión usa el certificado de producción del cliente."
            }
          />
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <select value={cbteTipo} onChange={(event) => setCbteTipo(Number(event.target.value))} className={fieldClass}>
            {INVOICE_TYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <select value={concepto} onChange={(event) => setConcepto(Number(event.target.value))} className={fieldClass}>
            <option value={1}>Productos</option>
            <option value={2}>Servicios</option>
            <option value={3}>Productos y servicios</option>
          </select>
          <select value={docTipo} onChange={(event) => setDocTipo(Number(event.target.value))} className={fieldClass}>
            {DOC_TYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <input
            value={docNro}
            onChange={(event) => setDocNro(event.target.value)}
            placeholder="Documento del receptor"
            className={fieldClass}
            disabled={docTipo === 99}
          />
          <input
            value={receptorNombre}
            onChange={(event) => setReceptorNombre(event.target.value)}
            placeholder="Nombre del receptor"
            className={fieldClass}
          />
          <select value={condicion} onChange={(event) => setCondicion(Number(event.target.value))} className={fieldClass}>
            {IVA_CONDITIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <input value={neto} onChange={(event) => setNeto(event.target.value)} placeholder="Importe neto" className={fieldClass} />
          <select
            value={ivaId}
            onChange={(event) => setIvaId(Number(event.target.value))}
            className={fieldClass}
            disabled={cbteTipo === 11}
          >
            {IVA_RATES.map((item) => (
              <option key={item.id} value={item.id}>
                IVA {item.label}
              </option>
            ))}
          </select>
        </div>
        {!review ? (
          <button type="button" disabled={!clientId || busy} onClick={startReview} className={`${primaryBtn} mt-4`}>
            Revisar factura
          </button>
        ) : (
          <div className="mt-4 rounded-2xl bg-paper p-4 text-sm">
            <p className="font-medium">Revisión antes de pedir el CAE</p>
            <p className="mt-2">
              Emisor: {selectedClient?.name ?? "sin cliente"} · CUIT {selectedClient?.cuit ?? "faltante"}
            </p>
            <p>
              Receptor: {receptorNombre || "sin nombre"} · {docTipo === 99 ? "consumidor final" : docNro || "sin documento"}
            </p>
            <p>
              {INVOICE_TYPES.find((item) => item.id === cbteTipo)?.label} · neto {neto || "0"} · ambiente{" "}
              {homo ? "homologación" : "producción"}
            </p>
            {homo ? <p className="mt-2 text-warn">Prueba: no es un comprobante fiscal de producción</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!clientId || busy}
                onClick={() =>
                  void issue([
                    {
                      clientId,
                      operationId: `op_${crypto.randomUUID().replace(/-/g, "")}`,
                      cbteTipo,
                      concepto,
                      docTipo,
                      docNro,
                      receptorNombre,
                      condicionIvaReceptor: condicion,
                      neto,
                      ivaId,
                    },
                  ])
                }
                className={primaryBtn}
              >
                {busy ? "Pidiendo CAE…" : "Pedir CAE"}
              </button>
              <button type="button" onClick={() => setReview(false)} className={secondaryBtn}>
                Volver
              </button>
            </div>
          </div>
        )}
        <textarea
          value={batch}
          onChange={(event) => setBatch(event.target.value)}
          placeholder={"Lote, una factura por línea:\ndocNro;nombre;neto;condicionIva"}
          className="mt-4 min-h-24 w-full rounded-xl border border-line px-3 py-2 text-sm transition duration-150 hover:border-violet focus:border-violet-deep focus:outline-none"
        />
        <button
          type="button"
          disabled={!clientId || !batch.trim() || busy}
          onClick={() => {
            const items = batch
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => {
                const [lineDoc, nombre, lineNeto, lineCondicion] = line.split(";");
                return {
                  clientId,
                  operationId: `op_${crypto.randomUUID().replace(/-/g, "")}`,
                  cbteTipo,
                  concepto,
                  docTipo: 80,
                  docNro: lineDoc,
                  receptorNombre: nombre,
                  neto: lineNeto,
                  condicionIvaReceptor: Number(lineCondicion || condicion),
                  ivaId,
                };
              });
            void issue(items);
          }}
          className={`${secondaryBtn} mt-3`}
        >
          {homo ? "Emitir lote en homologación" : "Emitir lote"}
        </button>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Últimas facturas</h2>
        {invoices.length === 0 ? <p className="text-sm text-ink/65">Todavía no hay facturas emitidas.</p> : null}
        {invoices.map((invoice) => (
          <article key={invoice.id} className="rounded-2xl border border-line bg-white p-4">
            <p className="font-medium">
              {invoice.issuerName || clientName[invoice.clientId] || invoice.clientId} ·{" "}
              {invoice.cbteTipo === 1 ? "A" : invoice.cbteTipo === 6 ? "B" : "C"} {invoice.cbteNro ?? "s/n"} · $
              {invoice.impTotal.toFixed(2)}
            </p>
            <p className="mt-1 text-sm text-ink/65">
              {invoice.receptorNombre || invoice.docNro} · {STATUS_LABEL[invoice.status] ?? invoice.status}
              {invoice.status === "authorized" ? ` · CAE ${invoice.cae}` : invoice.arcaError ? ` · ${invoice.arcaError}` : ""}
            </p>
            {invoice.status === "authorized" ? (
              <a href={`/api/invoices/${invoice.id}/pdf`} className={`${secondaryBtn} mt-3`}>
                Descargar PDF
              </a>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = credentials.find((item) => item.clientId === clientId);
  const selectedClient = clients.find((item) => item.id === clientId);
  const clientName = useMemo(() => {
    return Object.fromEntries(clients.map((client) => [client.id, client.name]));
  }, [clients]);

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
    if (!clientId && clientsData.clients?.[0]) setClientId(clientsData.clients[0].id);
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
          setError(credsData.error ?? "No pude leer los certificados.");
          return;
        }
        setClients(clientsData.clients ?? []);
        setCredentials(credsData.credentials ?? []);
        setEnvironment(credsData.environment ?? "homo");
        setInvoices(invoicesData.invoices ?? []);
        setClientId((current) => current || clientsData.clients?.[0]?.id || "");
        if (!statusRes.ok) {
          setArcaStatus(statusData.error ?? "ARCA no respondió.");
          return;
        }
        setArcaStatus(
          `Homologación: app ${statusData.dummy?.appServer}, base ${statusData.dummy?.dbServer}, auth ${statusData.dummy?.authServer}`,
        );
      })
      .catch(() => setError("No pude cargar facturación."));
  }, [enabled]);

  async function postCredential(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    setError(null);
    setNotice(null);
    const response = await fetch("/api/arca/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, clientId, puntoVenta: Number(puntoVenta), ...extra }),
    });
    const data = (await response.json()) as { error?: string; lastFacturaC?: number };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "No pude completar el paso.");
      return;
    }
    if (action === "test") {
      setNotice(
        `El certificado autenticó y consultó la última factura C: ${data.lastFacturaC ?? 0}. Eso no prueba todavía un CAE.`,
      );
    }
    if (action === "csr") setNotice("CSR generado. Descargalo y subilo a WSASS de ARCA.");
    if (action === "certificate") setNotice("Certificado guardado. Todavía falta probar la conexión.");
    await load();
  }

  async function issue(items: Record<string, unknown>[]) {
    setBusy(true);
    setError(null);
    setNotice(null);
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
    setBusy(false);
    if (data.invoices) setInvoices(data.invoices);
    const failed = data.results?.filter((item) => !item.ok) ?? [];
    if (!response.ok || failed.length) {
      setError(failed[0]?.error ?? data.error ?? "ARCA no autorizó la factura.");
      return;
    }
    setNotice(items.length === 1 ? "Factura autorizada en homologación." : `${items.length} facturas autorizadas en homologación.`);
    setNeto("");
    setBatch("");
    setReview(false);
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

  const missing = [
    !selectedClient?.cuit ? "CUIT del emisor" : null,
    !selected?.hasCertificate ? "certificado" : null,
    !selected?.puntoVenta ? "punto de venta" : null,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm font-medium text-warn">Prueba: no es un comprobante fiscal de producción</p>
        <p className="mt-2 text-sm text-ink/70">
          Ambiente {environment === "prod" ? "producción" : "homologación"}
          {arcaStatus ? `. ${arcaStatus}` : ""}
        </p>
      </div>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          Certificado del cliente
          <HelpTip text="Cuentiva genera la clave y el CSR. El certificado lo emite ARCA y se pega acá. Hoy opera en homologación." />
        </h2>
        <p className="mt-2 text-sm text-ink/70">
          El emisor es el cliente elegido, no el mail del estudio. Cuentiva genera la clave y el CSR. El certificado lo
          emite ARCA. La clave privada queda cifrada.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            Cliente emisor
            <select
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              className="mt-1 w-full rounded-xl border border-line px-3 py-2"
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
            Punto de venta
            <input
              value={puntoVenta}
              onChange={(event) => setPuntoVenta(event.target.value)}
              placeholder="Punto de venta"
              className="mt-1 w-full rounded-xl border border-line px-3 py-2"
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
          <button type="button" disabled={!clientId || busy} onClick={() => void postCredential("csr")} className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
            Generar CSR
          </button>
          {selected ? (
            <a href={`/api/arca/credentials/${clientId}/csr`} className="rounded-full border border-line px-4 py-2 text-sm">
              Descargar CSR
            </a>
          ) : null}
          <button type="button" disabled={!clientId || busy} onClick={() => void postCredential("punto-venta")} className="rounded-full border border-line px-4 py-2 text-sm">
            Guardar punto de venta
          </button>
          <button type="button" disabled={!selected?.hasCertificate || busy} onClick={() => void postCredential("test")} className="rounded-full border border-line px-4 py-2 text-sm">
            Probar conexión
          </button>
        </div>
        <textarea
          value={certificate}
          onChange={(event) => setCertificate(event.target.value)}
          placeholder="Pegá el certificado de ARCA"
          className="mt-4 min-h-32 w-full rounded-xl border border-line px-3 py-2 font-mono text-xs"
        />
        <button
          type="button"
          disabled={!clientId || !certificate || busy}
          onClick={() => void postCredential("certificate", { certificate })}
          className="mt-3 rounded-full border border-line px-4 py-2 text-sm"
        >
          Guardar certificado
        </button>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          Emitir factura
          <HelpTip text="La emisión usa el certificado del cliente en homologación de ARCA. Todavía no genera comprobantes reales." />
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <select value={cbteTipo} onChange={(event) => setCbteTipo(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2">
            {INVOICE_TYPES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <select value={concepto} onChange={(event) => setConcepto(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2">
            <option value={1}>Productos</option>
            <option value={2}>Servicios</option>
            <option value={3}>Productos y servicios</option>
          </select>
          <select value={docTipo} onChange={(event) => setDocTipo(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2">
            {DOC_TYPES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <input value={docNro} onChange={(event) => setDocNro(event.target.value)} placeholder="Documento del receptor" className="rounded-xl border border-line px-3 py-2" />
          <input value={receptorNombre} onChange={(event) => setReceptorNombre(event.target.value)} placeholder="Nombre del receptor" className="rounded-xl border border-line px-3 py-2" />
          <select value={condicion} onChange={(event) => setCondicion(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2">
            {IVA_CONDITIONS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <input value={neto} onChange={(event) => setNeto(event.target.value)} placeholder="Importe neto" className="rounded-xl border border-line px-3 py-2" />
          <select value={ivaId} onChange={(event) => setIvaId(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2" disabled={cbteTipo === 11}>
            {IVA_RATES.map((item) => (
              <option key={item.id} value={item.id}>IVA {item.label}</option>
            ))}
          </select>
        </div>
        {!review ? (
          <button
            type="button"
            disabled={!clientId || busy}
            onClick={() => setReview(true)}
            className="mt-4 rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white"
          >
            Revisar factura
          </button>
        ) : (
          <div className="mt-4 rounded-2xl bg-paper p-4 text-sm">
            <p className="font-medium">Revisión antes de pedir el CAE</p>
            <p className="mt-2">Emisor: {selectedClient?.name ?? "sin cliente"} · CUIT {selectedClient?.cuit ?? "faltante"}</p>
            <p>Receptor: {receptorNombre || "sin nombre"} · {docNro || "sin documento"}</p>
            <p>
              {INVOICE_TYPES.find((item) => item.id === cbteTipo)?.label} · neto {neto || "0"} · ambiente{" "}
              {environment === "prod" ? "producción" : "homologación"}
            </p>
            <p className="mt-2 text-warn">Prueba: no es un comprobante fiscal de producción</p>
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
                className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white"
              >
                Pedir CAE
              </button>
              <button type="button" onClick={() => setReview(false)} className="rounded-full border border-line px-4 py-2 text-sm">
                Volver
              </button>
            </div>
          </div>
        )}
        <textarea
          value={batch}
          onChange={(event) => setBatch(event.target.value)}
          placeholder={"Lote, una factura por línea:\ndocNro;nombre;neto;condicionIva"}
          className="mt-4 min-h-24 w-full rounded-xl border border-line px-3 py-2 text-sm"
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
          className="mt-3 rounded-full border border-line px-4 py-2 text-sm"
        >
          Emitir lote en homologación
        </button>
      </section>

      {error ? <p className="text-sm text-warn">{error}</p> : null}
      {notice ? <p className="text-sm text-ok">{notice}</p> : null}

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
              <a href={`/api/invoices/${invoice.id}/pdf`} className="mt-3 inline-flex rounded-full border border-line px-3 py-1.5 text-sm">
                Descargar PDF
              </a>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}

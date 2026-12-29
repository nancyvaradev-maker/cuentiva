"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { HelpTip } from "@/components/help-tip";
import { needsControlAttention, type ControlSummary } from "@/lib/controls";

type UploadRow = {
  id: string;
  filename: string;
  kind: "cuenta" | "tarjeta";
  source: "portal" | "manual";
  status: "ok" | "error";
  error: string | null;
  createdAt: string;
  clientName: string;
  bankLabel: string | null;
  cardLabel: string | null;
  movements: number;
  controls: ControlSummary;
};

type ClientOption = { id: string; name: string };
type Filter = "exitosos" | "diferencias" | "incompleta" | "todos";

export function InboxPanel({ portalEnabled }: { portalEnabled: boolean }) {
  const [uploads, setUploads] = useState<UploadRow[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [kind, setKind] = useState<"cuenta" | "tarjeta">("cuenta");
  const [clientId, setClientId] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    const [inboxResponse, clientsResponse] = await Promise.all([fetch("/api/inbox"), fetch("/api/clients")]);
    const inbox = (await inboxResponse.json()) as { uploads?: UploadRow[]; error?: string };
    const clientData = (await clientsResponse.json()) as { clients?: ClientOption[] };
    if (!inboxResponse.ok) {
      setError(inbox.error ?? "No pude leer la bandeja.");
      setLoading(false);
      return;
    }
    setUploads(inbox.uploads ?? []);
    setClients(clientData.clients ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void Promise.all([fetch("/api/inbox"), fetch("/api/clients")])
      .then(async ([inboxResponse, clientsResponse]) => {
        const inbox = (await inboxResponse.json()) as { uploads?: UploadRow[]; error?: string };
        const clientData = (await clientsResponse.json()) as { clients?: ClientOption[] };
        if (!inboxResponse.ok) {
          setError(inbox.error ?? "No pude leer la bandeja.");
          setLoading(false);
          return;
        }
        setUploads(inbox.uploads ?? []);
        setClients(clientData.clients ?? []);
        setLoading(false);
      })
      .catch(() => {
        setError("No pude leer la bandeja.");
        setLoading(false);
      });
  }, []);

  async function upload(files: File[]) {
    setBusy(true);
    setError(null);
    setNotice(null);
    const body = new FormData();
    body.append("kind", kind);
    if (clientId) body.append("clientId", clientId);
    files.forEach((file) => body.append("files", file));
    const response = await fetch("/api/inbox", { method: "POST", body });
    const data = (await response.json()) as {
      error?: string | null;
      partial?: boolean;
      files?: { filename: string; ok: boolean; error: string | null }[];
    };
    setBusy(false);
    if (!response.ok && !data.partial) {
      setError(data.error ?? "No pude procesar el archivo.");
      await load();
      return;
    }
    if (data.files?.length) {
      setNotice(
        data.files
          .map((file) => (file.ok ? `${file.filename}: conversión completada.` : `${file.filename}: ${file.error}`))
          .join(" "),
      );
    }
    await load();
  }

  const visible = useMemo(() => {
    if (filter === "exitosos") return uploads.filter((upload) => upload.controls.status === "correctos");
    if (filter === "diferencias") return uploads.filter((upload) => upload.controls.status === "diferencias");
    if (filter === "incompleta") {
      return uploads.filter((upload) => needsControlAttention(upload.controls.status) && upload.controls.status !== "diferencias");
    }
    return uploads;
  }, [uploads, filter]);

  if (!portalEnabled) {
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <p className="text-ink/75">La bandeja se habilita con los planes para estudios. El conversor libre sigue disponible.</p>
        <Link href="/precios" className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Ver condiciones
        </Link>
      </div>
    );
  }

  const converted = uploads.filter((upload) => upload.status === "ok").length;
  const attention = uploads.filter((upload) => needsControlAttention(upload.controls.status)).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <p className="text-sm font-medium">Subir archivos</p>
          <HelpTip text="Elegí extracto de cuenta o resumen de tarjeta, asignalo a un cliente si corresponde y subí el PDF digital del homebanking." />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ["cuenta", "Extracto de cuenta"],
            ["tarjeta", "Resumen de tarjeta"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setKind(value as "cuenta" | "tarjeta")}
              className={`rounded-full px-4 py-2 text-sm ${
                kind === value ? "bg-violet-deep text-white" : "border border-line bg-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-sm text-ink/70">
          Asignar a un cliente
          <select
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            className="mt-2 w-full rounded-xl border border-line px-3 py-2"
          >
            <option value="">Carga del estudio</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block cursor-pointer rounded-3xl border border-dashed border-violet/50 bg-paper p-8 text-center">
          <input
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files.length > 0) void upload(files);
              event.target.value = "";
            }}
          />
          <p className="text-lg font-medium">Elegí uno o más PDF</p>
          <p className="mt-2 text-sm text-ink/65">Hasta 5 PDF digitales, 8 MB cada uno. También podés subir archivos vos.</p>
        </label>
        {busy ? <p className="mt-3 text-sm text-ink/70">Leyendo el PDF…</p> : null}
        {notice ? <p className="mt-3 text-sm text-ink/75">{notice}</p> : null}
        {error ? <p className="mt-3 text-sm text-warn">{error}</p> : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <HelpTip text="Exitosos: controles correctos. Con diferencias: el saldo no cierra. Verificación incompleta: faltan datos o el PDF no se pudo convertir. Todos: muestra todos los archivos." />
        {[
          ["exitosos", "Exitosos"],
          ["diferencias", "Con diferencias"],
          ["incompleta", "Verificación incompleta"],
          ["todos", "Todos"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value as Filter)}
            className={`rounded-full px-4 py-2 text-sm ${
              filter === value ? "bg-violet-deep text-white" : "border border-line bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="text-sm text-ink/65">
        {loading
          ? "Cargando bandeja…"
          : uploads.length === 0
            ? "Todavía no hay archivos."
            : `${uploads.length} ${uploads.length === 1 ? "archivo recibido" : "archivos recibidos"} · ${converted} ${converted === 1 ? "conversión completada" : "conversiones completadas"}${
                attention > 0
                  ? ` · ${attention} ${attention === 1 ? "requiere atención por sus controles" : "requieren atención por sus controles"}`
                  : ""
              }.`}
      </p>

      {!loading && uploads.length > 0 && visible.length === 0 ? (
        <p className="text-sm text-ink/65">
          {filter === "exitosos"
            ? "No hay archivos con controles correctos."
            : filter === "diferencias"
              ? "No hay archivos con diferencias."
              : "No hay archivos con verificación incompleta."}
        </p>
      ) : null}

      <ul className="space-y-3">
        {visible.map((upload) => (
          <li key={upload.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/estudio/inbox/${upload.id}`} className="font-medium hover:text-violet-deep">
                  {upload.filename}
                </Link>
                <p className="mt-1 text-sm text-ink/65">
                  {upload.clientName} · {upload.source === "portal" ? "Portal" : "Subido por el estudio"} ·{" "}
                  {upload.kind === "tarjeta" ? "Tarjeta" : "Cuenta"}
                  {upload.bankLabel ? ` · ${upload.bankLabel}` : ""}
                  {upload.cardLabel ? ` · ${upload.cardLabel}` : ""}
                </p>
                <p className="mt-1 text-sm text-ink/65">
                  {upload.status === "ok"
                    ? `Conversión completada · ${upload.movements} ${upload.movements === 1 ? "movimiento" : "movimientos"} · ${upload.controls.statusLabel}`
                    : `No convertido · ${upload.error}`}
                </p>
                <p className="mt-1 text-xs text-ink/45">{new Date(upload.createdAt).toLocaleString("es-AR")}</p>
              </div>
              {upload.status === "ok" ? (
                <a
                  href={`/api/uploads/${upload.id}/excel`}
                  className="rounded-full bg-violet-deep px-3 py-1.5 text-sm text-white"
                >
                  Descargar Excel
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

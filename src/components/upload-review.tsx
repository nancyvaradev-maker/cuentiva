"use client";

import { useEffect, useMemo, useState } from "react";

import { ControlSummaryCard } from "@/components/control-summary";
import { HelpTip } from "@/components/help-tip";
import { MovementsTable } from "@/components/movements-table";
import type { ControlSummary } from "@/lib/controls";
import { countExactMovements, countMatchingMovements } from "@/lib/imputations";
import type { StatementResult } from "@/lib/types";

type UploadDetail = {
  id: string;
  filename: string;
  kind: "cuenta" | "tarjeta";
  status: "ok" | "error";
  error: string | null;
  clientId: string | null;
  clientName: string;
  statements: StatementResult[];
  controls: ControlSummary;
};

type Scope = "file" | "client" | "studio";

export function UploadReview({ uploadId }: { uploadId: string }) {
  const [upload, setUpload] = useState<UploadDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState("");
  const [description, setDescription] = useState("");
  const [pattern, setPattern] = useState("");
  const [scope, setScope] = useState<Scope>("file");
  const [busy, setBusy] = useState(false);

  async function load() {
    const response = await fetch(`/api/uploads/${uploadId}`);
    const data = (await response.json()) as { upload?: UploadDetail; error?: string };
    if (!response.ok) {
      setError(data.error ?? "No pude leer el archivo.");
      return;
    }
    setUpload(data.upload ?? null);
  }

  useEffect(() => {
    void fetch(`/api/uploads/${uploadId}`)
      .then(async (response) => {
        const data = (await response.json()) as { upload?: UploadDetail; error?: string };
        if (!response.ok) {
          setError(data.error ?? "No pude leer el archivo.");
          return;
        }
        setUpload(data.upload ?? null);
      })
      .catch(() => setError("No pude leer el archivo."));
  }, [uploadId]);

  const exactMatches = useMemo(() => {
    if (!upload) return 0;
    return countExactMovements(upload.statements, description);
  }, [upload, description]);
  const ruleMatches = useMemo(() => {
    if (!upload) return 0;
    return countMatchingMovements(upload.statements, pattern || description);
  }, [upload, pattern, description]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const response = await fetch(`/api/uploads/${uploadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description, account, scope, pattern: pattern || description }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "No pude guardar la imputación.");
      return;
    }
    setAccount("");
    await load();
  }

  if (error && !upload) return <p className="text-sm text-warn">{error}</p>;
  if (!upload) return <p className="text-sm text-ink/65">Cargando archivo…</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-ink/65">{upload.clientName}</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-tight">
          {upload.filename}
          <HelpTip text="Revisá los movimientos, el control de saldos y bajá el Excel. Desde acá también podés imputar cuentas." />
        </h1>
        {upload.status === "ok" ? (
          <a
            href={`/api/uploads/${upload.id}/excel`}
            className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white"
          >
            Descargar Excel
          </a>
        ) : (
          <p className="mt-3 text-sm text-warn">{upload.error}</p>
        )}
      </div>

      <ControlSummaryCard summary={upload.controls} />

      {upload.status === "ok" ? (
        <form onSubmit={save} className="space-y-4 rounded-3xl border border-line bg-white p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              Imputar movimientos de este archivo
              <HelpTip text="Asignás una cuenta a los movimientos con esa descripción exacta. Podés corregir solo este archivo o guardar una regla para los próximos." />
            </h2>
            <p className="mt-2 text-sm text-ink/70">
              Asigná una cuenta a los movimientos cuya descripción coincida exactamente con este texto.
              Eso corrige este archivo. Una regla reutilizable se crea solo si elegís un alcance.
            </p>
          </div>
          <label className="block text-sm">
            Descripción exacta del movimiento
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              required
            />
          </label>
          <label className="block text-sm">
            Cuenta contable
            <input
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              required
            />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Alcance</legend>
            <label className="flex items-start gap-2 text-sm text-ink/80">
              <input type="radio" name="scope" checked={scope === "file"} onChange={() => setScope("file")} />
              Solo este archivo
            </label>
            {upload.clientId ? (
              <label className="flex items-start gap-2 text-sm text-ink/80">
                <input type="radio" name="scope" checked={scope === "client"} onChange={() => setScope("client")} />
                Próximos archivos de este cliente
              </label>
            ) : null}
            <label className="flex items-start gap-2 text-sm text-ink/80">
              <input type="radio" name="scope" checked={scope === "studio"} onChange={() => setScope("studio")} />
              Todos los clientes del estudio
            </label>
          </fieldset>
          {scope !== "file" ? (
            <label className="block text-sm">
              Texto que debe contener la descripción
              <input
                value={pattern}
                onChange={(event) => setPattern(event.target.value)}
                placeholder={description || "Ej. comisión"}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
          ) : null}
          <p className="text-sm text-ink/70">
            {exactMatches === 1
              ? "1 movimiento de este archivo tiene esta descripción exacta."
              : `${exactMatches} movimientos de este archivo tienen esta descripción exacta.`}
            {scope !== "file"
              ? ` La regla coincidiría con ${ruleMatches} ${ruleMatches === 1 ? "movimiento" : "movimientos"} de este archivo.`
              : null}
            {scope === "studio" ? " La regla se aplicará a todos los clientes del estudio." : null}
            {scope === "client" ? " La regla se aplicará a los próximos archivos de este cliente." : null}
            {scope === "file" ? " No se crea una regla reutilizable." : null}
          </p>
          <p className="text-sm text-ink/60">
            Si varias reglas coinciden, primero vale la del cliente, después la del estudio y, dentro del
            mismo alcance, el texto más largo.
          </p>
          <button type="submit" disabled={busy} className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
            Guardar imputación
          </button>
        </form>
      ) : null}
      {error ? <p className="text-sm text-warn">{error}</p> : null}

      {upload.statements.map((statement) => (
        <section key={statement.filename} className="space-y-3">
          <h2 className="text-lg font-semibold">
            {statement.bankLabel}
            {statement.cardLabel ? ` · ${statement.cardLabel}` : ""}
          </h2>
          <MovementsTable movements={statement.movements} kind={statement.kind} showAccount />
        </section>
      ))}
    </div>
  );
}

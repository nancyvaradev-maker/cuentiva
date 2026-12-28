"use client";

import { useRef, useState } from "react";

import { MovementsTable } from "@/components/movements-table";
import { formatAmount } from "@/lib/money";
import type { ConvertResponse, StatementKind, StatementResult } from "@/lib/types";

const LANES: {
  kind: StatementKind;
  title: string;
  detail: string;
  action: string;
  sampleHref: string;
  sampleLabel: string;
}[] = [
  {
    kind: "cuenta",
    title: "Extracto de cuenta",
    detail: "Cuenta corriente o caja de ahorro, con saldo por movimiento.",
    action: "Subir extractos",
    sampleHref: "/api/sample?kind=ok",
    sampleLabel: "Ejemplo de extracto",
  },
  {
    kind: "tarjeta",
    title: "Resumen de tarjeta",
    detail: "Visa, Mastercard o similar, con consumos, pagos y cierre.",
    action: "Subir resúmenes de tarjeta",
    sampleHref: "/api/sample?kind=tarjeta",
    sampleLabel: "Ejemplo de tarjeta",
  },
];

export function Converter() {
  const [busyKind, setBusyKind] = useState<StatementKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Extract<ConvertResponse, { ok: true }> | null>(null);
  const [activeKind, setActiveKind] = useState<StatementKind | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const cuentaInput = useRef<HTMLInputElement>(null);
  const tarjetaInput = useRef<HTMLInputElement>(null);

  async function convert(kind: StatementKind, selected: File[]) {
    setBusyKind(kind);
    setActiveKind(kind);
    setFiles(selected);
    setError(null);
    setResult(null);
    const body = new FormData();
    body.append("kind", kind);
    selected.forEach((file) => body.append("files", file));

    try {
      const response = await fetch("/api/convert", { method: "POST", body });
      const data = (await response.json()) as ConvertResponse;
      if (!data.ok) {
        setError(data.error);
        return;
      }
      setResult(data);
    } catch {
      setError("No pude convertir el archivo. Probá de nuevo.");
    } finally {
      setBusyKind(null);
    }
  }

  function downloadExcel(payload: Extract<ConvertResponse, { ok: true }>) {
    const bytes = Uint8Array.from(atob(payload.excelBase64), (char) => char.charCodeAt(0));
    const blob = new Blob([bytes], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = payload.excelName;
    link.click();
    URL.revokeObjectURL(url);
  }

  function inputFor(kind: StatementKind) {
    return kind === "cuenta" ? cuentaInput : tarjetaInput;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {LANES.map((lane) => (
          <div key={lane.kind} className="space-y-3">
            <div className="rounded-3xl border border-dashed border-violet/50 bg-white p-6 text-center">
              <input
                ref={inputFor(lane.kind)}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="sr-only"
                disabled={busyKind !== null}
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []);
                  if (selected.length > 0) void convert(lane.kind, selected);
                  event.target.value = "";
                }}
              />
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-deep">
                {lane.kind === "cuenta" ? "Cuenta bancaria" : "Tarjeta de crédito"}
              </p>
              <p className="mt-2 text-lg font-medium">{lane.title}</p>
              <p className="mt-2 text-sm text-ink/65">{lane.detail}</p>
              <p className="mt-3 text-sm text-ink/55">Hasta 5 PDF, 8 MB cada uno. No se guardan.</p>
              <button
                type="button"
                disabled={busyKind !== null}
                onClick={() => inputFor(lane.kind).current?.click()}
                className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink disabled:opacity-60"
              >
                {lane.action}
              </button>
              {activeKind === lane.kind && files.length > 0 ? (
                <p className="mt-3 font-mono text-xs text-ink/55">{files.map((file) => file.name).join(" · ")}</p>
              ) : (
                <p className="mt-3 text-sm text-ink/55">Elegí el PDF para ver acá el control y el Excel.</p>
              )}
            </div>
            <a
              href={lane.sampleHref}
              className="inline-flex rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-violet"
            >
              {lane.sampleLabel}
            </a>
          </div>
        ))}
      </div>

      <a
        href="/api/sample?kind=excel"
        className="inline-flex rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-violet"
      >
        Descargar Excel de ejemplo
      </a>

      {busyKind ? (
        <p className="text-sm text-ink/70">
          {busyKind === "tarjeta" ? "Leyendo el resumen de tarjeta…" : "Leyendo el extracto y controlando saldos…"}
        </p>
      ) : null}
      {error ? (
        <div className="rounded-2xl border border-warn/30 bg-white px-4 py-3 text-sm text-warn" role="alert">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink/70">Conversión lista. Revisá el control antes de usar el Excel. El PDF ya no está en el servidor.</p>
            <button
              type="button"
              onClick={() => downloadExcel(result)}
              className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink"
            >
              Descargar Excel
            </button>
          </div>
          {result.statements.map((statement) => (
            <StatementCard key={statement.filename} statement={statement} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function StatementCard({ statement }: { statement: StatementResult }) {
  return (
    <section className="space-y-3">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-deep">
          {statement.bankLabel}
          {statement.kind === "tarjeta"
            ? ` · ${statement.cardLabel ?? "Tarjeta de crédito"}`
            : " · Cuenta bancaria"}
        </p>
        <h2 className="mt-1 text-xl font-semibold">{statement.filename}</h2>
        <p className="mt-1 text-sm text-ink/65">
          {statement.movements.length} movimientos
          {statement.kind === "tarjeta"
            ? statement.mismatchCount > 0
              ? " · el cierre no coincide con el resumen"
              : statement.verifiedCount > 0
                ? " · cierre verificado"
                : ""
            : ` · ${statement.verifiedCount} saldos verificados${
                statement.mismatchCount > 0 ? ` · ${statement.mismatchCount} para revisar` : ""
              }`}
          {statement.closingBalance !== null ? ` · saldo actual ${formatAmount(statement.closingBalance)}` : ""}
        </p>
      </div>
      {statement.kind === "tarjeta" ? <CardSummary statement={statement} /> : null}
      <MovementsTable
        movements={statement.movements}
        kind={statement.kind}
        showAccount={statement.movements.some((movement) => Boolean(movement.account))}
      />
    </section>
  );
}

function CardSummary({ statement }: { statement: StatementResult }) {
  const payments = statement.movements.reduce((sum, movement) => sum + Math.min(movement.pesos ?? 0, 0), 0);
  const purchases = statement.movements.reduce((sum, movement) => sum + Math.max(movement.pesos ?? 0, 0), 0);
  const dollars = statement.movements.reduce((sum, movement) => sum + (movement.dollars ?? 0), 0);

  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ["Saldo anterior", formatAmount(statement.openingBalance)],
        ["Pagos y créditos", formatAmount(payments)],
        ["Consumos", formatAmount(purchases)],
        ["Dólares", formatAmount(dollars)],
      ].map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-line bg-white px-4 py-3">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">{label}</dt>
          <dd className="mt-1 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

"use client";

import { useState } from "react";

import { MovementsTable } from "@/components/movements-table";
import { demoMovements, demoOpening } from "@/lib/demo-data";
import { formatAmount } from "@/lib/money";

const steps = [
  { id: "pdf", label: "1. PDF del banco" },
  { id: "tabla", label: "2. Movimientos" },
  { id: "excel", label: "3. Excel" },
] as const;

export function DemoFlow() {
  const [step, setStep] = useState<(typeof steps)[number]["id"]>("excel");

  return (
    <div className="rounded-3xl border border-line bg-white p-4 shadow-[0_20px_50px_-32px_rgba(52,73,94,0.45)] md:p-6">
      <div className="flex flex-wrap gap-2">
        {steps.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStep(item.id)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              step === item.id ? "bg-violet-deep text-white" : "bg-paper text-ink/70 hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {step === "pdf" ? (
        <div className="mt-5 rounded-2xl border border-dashed border-violet/40 bg-paper p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-deep">Banco Galicia · ejemplo</p>
          <p className="mt-2 text-lg font-medium">Resumen de cuenta · octubre 2026</p>
          <p className="mt-1 text-sm text-ink/65">Saldo anterior {formatAmount(demoOpening)}</p>
          <ul className="mt-4 space-y-2 font-mono text-xs text-ink/80">
            {demoMovements.map((movement) => (
              <li key={movement.date} className="grid grid-cols-[1fr_auto] gap-3 border-b border-line/80 py-2 last:border-0">
                <span>
                  <span className="block text-ink/50">{movement.date}</span>
                  {movement.description}
                </span>
                <span className="self-end">{formatAmount(movement.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {step === "tabla" ? (
        <div className="mt-5">
          <p className="mb-3 text-sm text-ink/70">
            5 movimientos leídos · 5 de 5 saldos verificados · saldo final {formatAmount(demoMovements.at(-1)?.balance ?? null)}
          </p>
          <MovementsTable movements={demoMovements} compact />
        </div>
      ) : null}

      {step === "excel" ? (
        <div className="mt-5 rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm font-medium">cuentiva-ejemplo.xlsx</p>
          <p className="mt-1 text-sm text-ink/65">
            Ejemplo de cuenta con importes numéricos y la columna Control. Sirve para revisar el resultado
            antes de seguir trabajando.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {["Fecha", "Importe", "Saldo"].map((label) => (
              <div key={label} className="rounded-xl bg-white px-3 py-3 text-sm">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">{label}</p>
                <p className="mt-1">Como número</p>
              </div>
            ))}
          </div>
          <a
            href="/api/sample?kind=excel"
            className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink"
          >
            Descargar Excel de ejemplo
          </a>
        </div>
      ) : null}
    </div>
  );
}

import { HelpTip } from "@/components/help-tip";
import { formatAmount } from "@/lib/money";
import type { ControlSummary } from "@/lib/controls";

export function ControlSummaryCard({ summary }: { summary: ControlSummary }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5">
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-violet-deep">
        Control de saldos
        <HelpTip text="En cuentas se controla la cadena de saldos. En tarjetas, el cierre del período. Eso ayuda a detectar diferencias; revisá el resultado contra el PDF." />
      </p>
      <h2 className="mt-2 text-xl font-semibold">{summary.statusLabel}</h2>
      <p className="mt-2 text-sm text-ink/75">{summary.headline}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Movimientos extraídos" value={String(summary.movements)} />
        <Stat label="Controles correctos" value={String(summary.controlsCorrect)} />
        <Stat label="Diferencias detectadas" value={String(summary.differences)} />
        <Stat label="Controles no verificables" value={String(summary.unverifiable)} />
      </dl>
      {summary.issues.length > 0 ? (
        <ul className="mt-4 space-y-2 text-sm text-ink/80">
          {summary.issues.map((issue) => (
            <li key={`${issue.filename}-${issue.label}`} className="rounded-2xl border border-line bg-paper px-4 py-3">
              <p className="font-medium">{issue.label}</p>
              <p className="mt-1 text-ink/70">{issue.detail}</p>
              {issue.difference !== null ? (
                <p className="mt-1">Diferencia: {formatAmount(issue.difference)}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper px-4 py-3">
      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}

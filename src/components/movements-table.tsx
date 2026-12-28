import { formatAmount } from "@/lib/money";
import type { Movement, StatementKind } from "@/lib/types";

export function MovementsTable({
  movements,
  compact = false,
  kind = "cuenta",
  showAccount = false,
}: {
  movements: Movement[];
  compact?: boolean;
  kind?: StatementKind;
  showAccount?: boolean;
}) {
  if (kind === "tarjeta" && !compact) {
    return <CardMovementsTable movements={movements} showAccount={showAccount} />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-paper/80 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
          <tr>
            <th className="px-3 py-3 font-medium md:px-4">Fecha</th>
            <th className="px-3 py-3 font-medium md:px-4">Descripción</th>
            {compact ? null : (
              <>
                <th className="px-3 py-3 text-right font-medium md:px-4">Débito</th>
                <th className="px-3 py-3 text-right font-medium md:px-4">Crédito</th>
              </>
            )}
            <th className="px-3 py-3 text-right font-medium md:px-4">{compact ? "Importe" : "Saldo"}</th>
            {compact ? (
              <th className="px-3 py-3 text-right font-medium md:px-4">Saldo</th>
            ) : (
              <th className="px-3 py-3 font-medium md:px-4">Control</th>
            )}
            {showAccount ? <th className="px-3 py-3 font-medium md:px-4">Imputación</th> : null}
          </tr>
        </thead>
        <tbody>
          {movements.map((movement, index) => (
            <tr key={`${movement.date}-${index}`} className="border-b border-line last:border-0">
              <td className="whitespace-nowrap px-3 py-3 font-mono text-xs md:px-4">{movement.date}</td>
              <td className="px-3 py-3 md:px-4">{movement.description}</td>
              {compact ? null : (
                <>
                  <td className="px-3 py-3 text-right font-mono text-xs md:px-4">{formatAmount(movement.debit)}</td>
                  <td className="px-3 py-3 text-right font-mono text-xs md:px-4">{formatAmount(movement.credit)}</td>
                </>
              )}
              <td className="px-3 py-3 text-right font-mono text-xs md:px-4">
                {formatAmount(compact ? movement.amount : movement.balance)}
              </td>
              {compact ? (
                <td className="px-3 py-3 text-right font-mono text-xs md:px-4">{formatAmount(movement.balance)}</td>
              ) : (
                <td className="px-3 py-3 md:px-4">
                  {movement.balanceOk === null ? (
                    <span className="text-xs text-ink/45">No verificable</span>
                  ) : movement.balanceOk ? (
                    <span className="text-xs font-medium text-ok">OK</span>
                  ) : (
                    <span className="text-xs font-medium text-warn">
                      Revisar {formatAmount(movement.balanceDiff)}
                    </span>
                  )}
                </td>
              )}
              {showAccount ? (
                <td className="px-3 py-3 text-sm md:px-4">{movement.account ?? "—"}</td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardMovementsTable({ movements, showAccount }: { movements: Movement[]; showAccount: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-paper/80 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
          <tr>
            <th className="px-3 py-3 font-medium md:px-4">Fecha</th>
            <th className="px-3 py-3 font-medium md:px-4">Descripción</th>
            <th className="px-3 py-3 font-medium md:px-4">Cupón</th>
            <th className="px-3 py-3 font-medium md:px-4">Cuotas</th>
            <th className="px-3 py-3 font-medium md:px-4">Concepto</th>
            <th className="px-3 py-3 text-right font-medium md:px-4">Pesos</th>
            <th className="px-3 py-3 text-right font-medium md:px-4">Dólares</th>
            {showAccount ? <th className="px-3 py-3 font-medium md:px-4">Imputación</th> : null}
          </tr>
        </thead>
        <tbody>
          {movements.map((movement, index) => (
            <tr key={`${movement.date}-${index}`} className="border-b border-line last:border-0">
              <td className="whitespace-nowrap px-3 py-3 font-mono text-xs md:px-4">{movement.date}</td>
              <td className="px-3 py-3 md:px-4">{movement.description}</td>
              <td className="px-3 py-3 font-mono text-xs md:px-4">{movement.coupon ?? "—"}</td>
              <td className="px-3 py-3 font-mono text-xs md:px-4">{movement.installment ?? "—"}</td>
              <td className="px-3 py-3 md:px-4">{movement.concept === "pago" ? "Pago" : "Consumo"}</td>
              <td className="px-3 py-3 text-right font-mono text-xs md:px-4">{formatAmount(movement.pesos ?? null)}</td>
              <td className="px-3 py-3 text-right font-mono text-xs md:px-4">{formatAmount(movement.dollars ?? null)}</td>
              {showAccount ? <td className="px-3 py-3 text-sm md:px-4">{movement.account ?? "—"}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { roundMoney } from "@/lib/money";
import type { Movement } from "@/lib/types";

export function applyBalanceChain(
  openingBalance: number | null,
  rows: Omit<Movement, "balanceOk" | "balanceDiff">[],
): { movements: Movement[]; verifiedCount: number; mismatchCount: number; closingBalance: number | null } {
  let previous = openingBalance;
  let verifiedCount = 0;
  let mismatchCount = 0;

  const movements = rows.map((row) => {
    if (row.balance === null || previous === null) {
      if (row.balance !== null) previous = row.balance;
      else if (previous !== null) previous = roundMoney(previous + row.amount);
      return { ...row, balanceOk: null, balanceDiff: null };
    }

    const expected = roundMoney(previous + row.amount);
    const diff = roundMoney(row.balance - expected);
    const ok = Math.abs(diff) < 0.02;
    if (ok) verifiedCount += 1;
    else mismatchCount += 1;
    previous = row.balance;
    return { ...row, balanceOk: ok, balanceDiff: ok ? 0 : diff };
  });

  return {
    movements,
    verifiedCount,
    mismatchCount,
    closingBalance: movements.at(-1)?.balance ?? previous,
  };
}

export function applyCardChain(
  openingBalance: number | null,
  statementClosing: number | null,
  rows: Omit<Movement, "balanceOk" | "balanceDiff">[],
): { movements: Movement[]; verifiedCount: number; mismatchCount: number; closingBalance: number | null } {
  const movements: Movement[] = rows.map((row) => ({
    ...row,
    balance: null,
    balanceOk: null,
    balanceDiff: null,
  }));

  const pesosTotal = roundMoney(rows.reduce((sum, row) => sum + (row.pesos ?? (row.dollars ? 0 : row.amount)), 0));
  const computedClosing = openingBalance === null ? null : roundMoney(openingBalance + pesosTotal);
  if (statementClosing === null || computedClosing === null) {
    return { movements, verifiedCount: 0, mismatchCount: 0, closingBalance: statementClosing ?? computedClosing };
  }

  const diff = roundMoney(computedClosing - statementClosing);
  const ok = Math.abs(diff) < 0.02;
  return {
    movements,
    verifiedCount: ok ? 1 : 0,
    mismatchCount: ok ? 0 : 1,
    closingBalance: statementClosing,
  };
}

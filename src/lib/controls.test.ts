import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyBalanceChain, applyCardChain } from "./balance.ts";
import { summarizeStatement, summarizeUpload } from "./controls.ts";
import type { StatementResult } from "./types.ts";

function accountStatement(
  opening: number | null,
  rows: { date: string; description: string; amount: number; balance: number | null }[],
): StatementResult {
  const chain = applyBalanceChain(
    opening,
    rows.map((row) => ({
      date: row.date,
      description: row.description,
      debit: row.amount < 0 ? Math.abs(row.amount) : null,
      credit: row.amount > 0 ? row.amount : null,
      amount: row.amount,
      balance: row.balance,
    })),
  );
  return {
    filename: "cuenta.pdf",
    bank: "galicia",
    bankLabel: "Banco Galicia",
    cardBrand: null,
    cardLabel: null,
    kind: "cuenta",
    openingBalance: opening,
    closingBalance: chain.closingBalance,
    movements: chain.movements,
    verifiedCount: chain.verifiedCount,
    mismatchCount: chain.mismatchCount,
  };
}

describe("controles de cuenta", () => {
  it("marca controles correctos cuando la cadena cierra", () => {
    const summary = summarizeStatement(
      accountStatement(100, [
        { date: "01/10/2026", description: "Cobro", amount: 50, balance: 150 },
        { date: "02/10/2026", description: "Pago", amount: -20, balance: 130 },
      ]),
    );
    assert.equal(summary.status, "correctos");
    assert.equal(summary.movements, 2);
    assert.equal(summary.controlsCorrect, 2);
    assert.equal(summary.differences, 0);
    assert.match(summary.headline, /Sin diferencias detectadas/);
  });

  it("no trata la primera fila sin saldo anterior como verificada", () => {
    const summary = summarizeStatement(
      accountStatement(null, [
        { date: "01/10/2026", description: "Cobro", amount: 50, balance: 150 },
        { date: "02/10/2026", description: "Pago", amount: -20, balance: 130 },
      ]),
    );
    assert.equal(summary.status, "parcial");
    assert.equal(summary.unverifiable, 1);
    assert.equal(summary.controlsCorrect, 1);
    assert.notEqual(summary.statusLabel, "Controles correctos");
  });

  it("informa la diferencia del movimiento afectado", () => {
    const summary = summarizeStatement(
      accountStatement(100, [{ date: "01/10/2026", description: "Cobro", amount: 50, balance: 140 }]),
    );
    assert.equal(summary.status, "diferencias");
    assert.equal(summary.issues[0]?.difference, -10);
  });

  it("queda no verificable si ninguna fila tiene saldo", () => {
    const summary = summarizeStatement(
      accountStatement(null, [{ date: "01/10/2026", description: "Cobro", amount: 50, balance: null }]),
    );
    assert.equal(summary.status, "no-verificable");
    assert.equal(summary.controlsDone, 0);
  });
});

describe("controles de tarjeta", () => {
  it("usa el cierre del período y no la cantidad de movimientos", () => {
    const chain = applyCardChain(100000, 125000, [
      {
        date: "05-Nov-26",
        description: "Pago",
        debit: null,
        credit: null,
        amount: -100000,
        balance: null,
        pesos: -100000,
        dollars: null,
        concept: "pago",
      },
      {
        date: "08-Nov-26",
        description: "Consumo",
        debit: null,
        credit: null,
        amount: 125000,
        balance: null,
        pesos: 125000,
        dollars: null,
        concept: "consumo",
      },
    ]);
    const summary = summarizeStatement({
      filename: "tarjeta.pdf",
      bank: "galicia",
      bankLabel: "Banco Galicia",
      cardBrand: "visa",
      cardLabel: "Visa",
      kind: "tarjeta",
      openingBalance: 100000,
      closingBalance: chain.closingBalance,
      movements: chain.movements,
      verifiedCount: chain.verifiedCount,
      mismatchCount: chain.mismatchCount,
    });
    assert.equal(summary.movements, 2);
    assert.equal(summary.controlsDone, 1);
    assert.equal(summary.status, "correctos");
  });

  it("marca diferencia de cierre sin inventar controles por fila", () => {
    const chain = applyCardChain(100000, 120000, [
      {
        date: "08-Nov-26",
        description: "Consumo",
        debit: null,
        credit: null,
        amount: 25000,
        balance: null,
        pesos: 25000,
        dollars: null,
        concept: "consumo",
      },
    ]);
    const summary = summarizeStatement({
      filename: "tarjeta.pdf",
      bank: "galicia",
      bankLabel: "Banco Galicia",
      cardBrand: "visa",
      cardLabel: "Visa",
      kind: "tarjeta",
      openingBalance: 100000,
      closingBalance: chain.closingBalance,
      movements: chain.movements,
      verifiedCount: chain.verifiedCount,
      mismatchCount: chain.mismatchCount,
    });
    assert.equal(summary.status, "diferencias");
    assert.equal(summary.controlsDone, 1);
    assert.equal(summary.issues[0]?.difference, 5000);
  });
});

describe("archivo no convertido", () => {
  it("nunca aparece como verificado", () => {
    const summary = summarizeUpload({ status: "error", statements: [] });
    assert.equal(summary.status, "no-convertido");
    assert.equal(summary.controlsCorrect, 0);
  });
});

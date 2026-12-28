import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyImputations, countExactMovements, countMatchingMovements, rulesForUpload, sortRules } from "./imputations.ts";
import type { Imputation } from "./store.ts";
import type { Movement, StatementResult } from "./types.ts";

function rule(partial: Partial<Imputation> & Pick<Imputation, "id" | "pattern" | "account">): Imputation {
  return {
    studioId: "est_1",
    clientId: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

function movement(description: string, account: string | null = null): Movement {
  return {
    date: "01/10/2026",
    description,
    debit: 10,
    credit: null,
    amount: -10,
    balance: 90,
    balanceOk: true,
    balanceDiff: 0,
    account,
  };
}

describe("alcance de imputaciones", () => {
  it("aplica primero la regla del cliente y después la del estudio", () => {
    const rules = sortRules([
      rule({ id: "imp_studio", pattern: "COMISION", account: "Gastos generales" }),
      rule({ id: "imp_client", clientId: "cli_1", pattern: "COMISION", account: "Gastos del cliente" }),
    ]);
    const [applied] = applyImputations([movement("COMISION MENSUAL")], rules);
    assert.equal(applied.account, "Gastos del cliente");
  });

  it("no aplica la regla de un cliente a otro", () => {
    const scoped = rulesForUpload(
      [
        rule({ id: "imp_a", clientId: "cli_a", pattern: "SUELDO", account: "Sueldos A" }),
        rule({ id: "imp_studio", pattern: "SUELDO", account: "Sueldos estudio" }),
      ],
      "cli_b",
    );
    assert.deepEqual(
      scoped.map((item) => item.id),
      ["imp_studio"],
    );
  });

  it("conserva las reglas antiguas como alcance del estudio", () => {
    const scoped = rulesForUpload([rule({ id: "imp_old", pattern: "IVA", account: "Impuestos" })], "cli_1");
    assert.equal(scoped[0]?.clientId, null);
  });

  it("cuenta coincidencias del archivo actual sin cambiar el criterio de contiene", () => {
    const statements: StatementResult[] = [
      {
        filename: "a.pdf",
        bank: "galicia",
        bankLabel: "Banco Galicia",
        cardBrand: null,
        cardLabel: null,
        kind: "cuenta",
        openingBalance: 100,
        closingBalance: 80,
        verifiedCount: 2,
        mismatchCount: 0,
        movements: [movement("COMISION MENSUAL"), movement("TRANSFERENCIA"), movement("comision iva")],
      },
    ];
    assert.equal(countMatchingMovements(statements, "comision"), 2);
    assert.equal(countExactMovements(statements, "COMISION MENSUAL"), 1);
  });
});

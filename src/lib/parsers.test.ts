import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { applyBalanceChain } from "./balance.ts";
import { parseStatement } from "./parsers.ts";

const MERCADO_PAGO_TEXT = `
RESUMEN DE CUENTA EN PESOS
Mercado Pago
Saldo inicial: $ 1.000,00 Entradas: $ 200,00
Salidas: $ -50,00 Saldo final: $ 1.150,00
DETALLE DE MOVIMIENTOS
Fecha Descripción ID de la
operación Valor Saldo
01-08-2025 Transferencia recibida
CLIENTE UNO 111111111111 $ 200,00 $ 1.200,00
01-08-2025 Pago Comercio 222222222222 $ -50,00 $ 1.150,00
2/26
Fecha Descripción ID de la
operación Valor Saldo
02-08-2025
Transferencia recibida
CLIENTE DOS
333333333333 $ 10,00 $ 1.160,00
`;

describe("lector de extractos", () => {
  it("toma el saldo inicial aunque la misma línea traiga las entradas", () => {
    const parsed = parseStatement(MERCADO_PAGO_TEXT, "cuenta");
    assert.equal(parsed.openingBalance, 1000);
  });

  it("arma el movimiento cuando la fecha y el importe vienen en líneas distintas", () => {
    const parsed = parseStatement(MERCADO_PAGO_TEXT, "cuenta");
    assert.equal(parsed.movements.length, 3);
    assert.equal(parsed.movements[0]?.date, "01/08/2025");
    assert.equal(parsed.movements[0]?.amount, 200);
    assert.equal(parsed.movements[0]?.balance, 1200);
    assert.match(parsed.movements[0]?.description ?? "", /Transferencia recibida/);
    assert.doesNotMatch(parsed.movements[0]?.description ?? "", /\$/);
    assert.equal(parsed.movements[2]?.amount, 10);
    assert.equal(parsed.movements[2]?.balance, 1160);
  });

  it("cierra la cadena de saldos del extracto partido", () => {
    const parsed = parseStatement(MERCADO_PAGO_TEXT, "cuenta");
    const chain = applyBalanceChain(parsed.openingBalance, parsed.movements);
    assert.equal(chain.mismatchCount, 0);
    assert.equal(chain.verifiedCount, 3);
    assert.equal(chain.closingBalance, 1160);
  });

  it("sigue leyendo un movimiento de una sola línea", () => {
    const parsed = parseStatement(
      `
Banco Galicia
Saldo anterior 500,00
01/08/2026 Cobro cliente 80,00 580,00
02/08/2026 Pago servicio -30,00 550,00
`,
      "cuenta",
    );
    assert.equal(parsed.openingBalance, 500);
    assert.equal(parsed.movements.length, 2);
    assert.equal(parsed.movements[1]?.amount, -30);
    assert.equal(parsed.movements[1]?.balance, 550);
  });
});

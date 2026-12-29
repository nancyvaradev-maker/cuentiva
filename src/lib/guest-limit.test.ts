import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  addGuestUsage,
  emptyGuestUsage,
  encodeGuestUsage,
  guestWouldExceed,
  parseGuestUsage,
  remainingGuestUsage,
} from "./guest-limit.ts";

describe("límite del conversor sin entrar", () => {
  it("deja 2 de cuenta y 2 de tarjeta", () => {
    let usage = emptyGuestUsage();
    assert.equal(guestWouldExceed(usage, "cuenta", 2), false);
    usage = addGuestUsage(usage, "cuenta", 2);
    usage = addGuestUsage(usage, "tarjeta", 2);
    assert.deepEqual(remainingGuestUsage(usage), { cuenta: 0, tarjeta: 0 });
    assert.equal(guestWouldExceed(usage, "cuenta", 1), true);
    assert.equal(guestWouldExceed(usage, "tarjeta", 1), true);
  });

  it("el tercero de un tipo pide ingresar aunque el otro tipo siga libre", () => {
    const usage = addGuestUsage(emptyGuestUsage(), "cuenta", 2);
    assert.equal(guestWouldExceed(usage, "cuenta", 1), true);
    assert.equal(guestWouldExceed(usage, "tarjeta", 1), false);
  });

  it("una carga de 3 archivos del mismo tipo supera el tope", () => {
    assert.equal(guestWouldExceed(emptyGuestUsage(), "tarjeta", 3), true);
  });

  it("lee el uso firmado y descarta un valor alterado", () => {
    const token = encodeGuestUsage({ cuenta: 1, tarjeta: 2 });
    assert.deepEqual(parseGuestUsage(token), { cuenta: 1, tarjeta: 2 });
    assert.deepEqual(parseGuestUsage(`${token}x`), emptyGuestUsage());
  });
});

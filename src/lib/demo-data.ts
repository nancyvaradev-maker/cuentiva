import type { Movement, StatementResult } from "@/lib/types";

export const demoOpening = 310200;
export const demoCardOpening = 100000;
export const demoCardClosing = 125000;

export const demoCardMovements = [
  { date: "05-Nov-26", description: "SU PAGO EN PESOS", amount: "-100.000,00" },
  { date: "08-Nov-26", description: "COMERCIO EJEMPLO C.01/03 000123", amount: "80.000,00" },
  { date: "12-Nov-26", description: "SERVICIO ONLINE 000456", amount: "45.000,00" },
] as const;

export const demoMovements: Movement[] = [
  {
    date: "02/10/2026",
    description: "Transferencia recibida ACME SA",
    debit: null,
    credit: 85000,
    amount: 85000,
    balance: 395200,
    balanceOk: true,
    balanceDiff: 0,
  },
  {
    date: "03/10/2026",
    description: "Débito automático servicios",
    debit: 12400,
    credit: null,
    amount: -12400,
    balance: 382800,
    balanceOk: true,
    balanceDiff: 0,
  },
  {
    date: "05/10/2026",
    description: "Comisión mantenimiento",
    debit: 1850,
    credit: null,
    amount: -1850,
    balance: 380950,
    balanceOk: true,
    balanceDiff: 0,
  },
  {
    date: "07/10/2026",
    description: "Depósito en efectivo",
    debit: null,
    credit: 40000,
    amount: 40000,
    balance: 420950,
    balanceOk: true,
    balanceDiff: 0,
  },
  {
    date: "09/10/2026",
    description: "Imp. Ley 25.413",
    debit: 756,
    credit: null,
    amount: -756,
    balance: 420194,
    balanceOk: true,
    balanceDiff: 0,
  },
];

export const demoAccountStatement: StatementResult = {
  filename: "cuentiva-ejemplo-galicia.pdf",
  bank: "galicia",
  bankLabel: "Banco Galicia",
  cardBrand: null,
  cardLabel: null,
  kind: "cuenta",
  openingBalance: demoOpening,
  closingBalance: demoMovements.at(-1)?.balance ?? null,
  movements: demoMovements,
  verifiedCount: demoMovements.length,
  mismatchCount: 0,
};

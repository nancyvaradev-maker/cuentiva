export type BankId =
  | "galicia"
  | "santander"
  | "bbva"
  | "nacion"
  | "macro"
  | "mercado-pago"
  | "provincia"
  | "ciudad"
  | "icbc"
  | "hsbc"
  | "supervielle"
  | "patagonia"
  | "comafi"
  | "hipotecario"
  | "credicoop"
  | "brubank"
  | "naranja-x"
  | "bind"
  | "bancor"
  | "santa-fe"
  | "entre-rios"
  | "corrientes"
  | "chaco"
  | "neuquen"
  | "san-juan"
  | "la-pampa"
  | "la-rioja"
  | "formosa"
  | "santa-cruz"
  | "chubut"
  | "tierra-del-fuego"
  | "municipal-rosario"
  | "comercio"
  | "coinag"
  | "bica"
  | "masventas"
  | "roela"
  | "desconocido";

export type PlanId = "prueba" | "freelance" | "estudio" | "cowork";

export type StatementKind = "cuenta" | "tarjeta";

export type CardBrandId =
  | "visa"
  | "mastercard"
  | "amex"
  | "cabal"
  | "naranja"
  | "diners"
  | "desconocida";

export type CardConcept = "pago" | "consumo";

export type Movement = {
  date: string;
  description: string;
  debit: number | null;
  credit: number | null;
  amount: number;
  balance: number | null;
  balanceOk: boolean | null;
  balanceDiff: number | null;
  coupon?: string | null;
  installment?: string | null;
  pesos?: number | null;
  dollars?: number | null;
  concept?: CardConcept | null;
  account?: string | null;
};

export type StatementResult = {
  filename: string;
  bank: BankId;
  bankLabel: string;
  cardBrand: CardBrandId | null;
  cardLabel: string | null;
  kind: StatementKind;
  openingBalance: number | null;
  closingBalance: number | null;
  movements: Movement[];
  verifiedCount: number;
  mismatchCount: number;
};

export type ConvertSuccess = {
  ok: true;
  statements: StatementResult[];
  excelBase64: string;
  excelName: string;
};

export type ConvertFailure = {
  ok: false;
  error: string;
  code: "unsupported" | "empty" | "invalid" | "too-large" | "login";
};

export type ConvertResponse = ConvertSuccess | ConvertFailure;

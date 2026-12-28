import { roundMoney } from "@/lib/money";
import type { Movement, StatementResult } from "@/lib/types";

export type ControlStatus =
  | "correctos"
  | "diferencias"
  | "parcial"
  | "no-verificable"
  | "no-convertido";

export type ControlIssue = {
  filename: string;
  label: string;
  detail: string;
  difference: number | null;
};

export type ControlSummary = {
  status: ControlStatus;
  statusLabel: string;
  movements: number;
  controlsDone: number;
  controlsCorrect: number;
  differences: number;
  unverifiable: number;
  headline: string;
  issues: ControlIssue[];
};

const STATUS_LABEL: Record<ControlStatus, string> = {
  correctos: "Controles correctos",
  diferencias: "Con diferencias",
  parcial: "Verificación parcial",
  "no-verificable": "No verificable",
  "no-convertido": "No convertido",
};

export function summarizeUpload(input: {
  status: "ok" | "error";
  statements: StatementResult[];
}): ControlSummary {
  if (input.status !== "ok" || input.statements.length === 0) {
    return emptySummary("no-convertido", 0);
  }

  const parts = input.statements.map(summarizeStatement);
  const movements = parts.reduce((sum, part) => sum + part.movements, 0);
  const controlsDone = parts.reduce((sum, part) => sum + part.controlsDone, 0);
  const controlsCorrect = parts.reduce((sum, part) => sum + part.controlsCorrect, 0);
  const differences = parts.reduce((sum, part) => sum + part.differences, 0);
  const unverifiable = parts.reduce((sum, part) => sum + part.unverifiable, 0);
  const issues = parts.flatMap((part) => part.issues);
  const status = resolveStatus({ controlsDone, differences, unverifiable });

  return {
    status,
    statusLabel: STATUS_LABEL[status],
    movements,
    controlsDone,
    controlsCorrect,
    differences,
    unverifiable,
    headline: headlineFor({ status, movements, controlsCorrect, differences, unverifiable }),
    issues,
  };
}

export function summarizeStatement(statement: StatementResult): ControlSummary {
  if (statement.kind === "tarjeta") return summarizeCard(statement);
  return summarizeAccount(statement);
}

function summarizeAccount(statement: StatementResult): ControlSummary {
  let controlsCorrect = 0;
  let differences = 0;
  let unverifiable = 0;
  const issues: ControlIssue[] = [];

  for (const movement of statement.movements) {
    if (movement.balanceOk === true) {
      controlsCorrect += 1;
      continue;
    }
    if (movement.balanceOk === false) {
      differences += 1;
      issues.push({
        filename: statement.filename,
        label: `${movement.date} · ${movement.description}`,
        detail: "La cadena de saldos no cierra en este movimiento.",
        difference: movement.balanceDiff,
      });
      continue;
    }
    unverifiable += 1;
  }

  const controlsDone = controlsCorrect + differences;
  const status = resolveStatus({ controlsDone, differences, unverifiable });
  return {
    status,
    statusLabel: STATUS_LABEL[status],
    movements: statement.movements.length,
    controlsDone,
    controlsCorrect,
    differences,
    unverifiable,
    headline: headlineFor({
      status,
      movements: statement.movements.length,
      controlsCorrect,
      differences,
      unverifiable,
    }),
    issues,
  };
}

function summarizeCard(statement: StatementResult): ControlSummary {
  const difference = cardDifference(statement);
  const canVerify = statement.openingBalance !== null && statement.closingBalance !== null && difference !== null;
  const matches = canVerify && Math.abs(difference) < 0.02;
  const controlsDone = canVerify ? 1 : 0;
  const controlsCorrect = matches ? 1 : 0;
  const differences = canVerify && !matches ? 1 : 0;
  const unverifiable = canVerify ? 0 : 1;
  const status = resolveStatus({ controlsDone, differences, unverifiable });
  const issues: ControlIssue[] = [];

  if (differences > 0) {
    issues.push({
      filename: statement.filename,
      label: "Cierre del período",
      detail: "El saldo anterior más pagos y consumos no coincide con el saldo actual del resumen.",
      difference,
    });
  }

  return {
    status,
    statusLabel: STATUS_LABEL[status],
    movements: statement.movements.length,
    controlsDone,
    controlsCorrect,
    differences,
    unverifiable,
    headline: headlineFor({
      status,
      movements: statement.movements.length,
      controlsCorrect,
      differences,
      unverifiable,
    }),
    issues,
  };
}

function cardDifference(statement: StatementResult): number | null {
  if (statement.openingBalance === null || statement.closingBalance === null) return null;
  const pesosTotal = roundMoney(
    statement.movements.reduce((sum, movement) => sum + cardPesos(movement), 0),
  );
  return roundMoney(statement.openingBalance + pesosTotal - statement.closingBalance);
}

function cardPesos(movement: Movement): number {
  return movement.pesos ?? (movement.dollars ? 0 : movement.amount);
}

function resolveStatus(input: {
  controlsDone: number;
  differences: number;
  unverifiable: number;
}): ControlStatus {
  if (input.differences > 0) return "diferencias";
  if (input.controlsDone === 0) return "no-verificable";
  if (input.unverifiable > 0) return "parcial";
  return "correctos";
}

function headlineFor(input: {
  status: ControlStatus;
  movements: number;
  controlsCorrect: number;
  differences: number;
  unverifiable: number;
}): string {
  const movements = `${input.movements} ${input.movements === 1 ? "movimiento" : "movimientos"}`;
  if (input.status === "no-convertido") return "La extracción falló. No hay un resultado para controlar.";
  if (input.status === "no-verificable") {
    return `${movements} · No hay datos suficientes para realizar controles.`;
  }
  if (input.status === "diferencias") {
    return `${movements} · ${input.differences} ${input.differences === 1 ? "diferencia detectada" : "diferencias detectadas"}`;
  }
  if (input.status === "parcial") {
    return `${movements} · ${input.controlsCorrect} ${input.controlsCorrect === 1 ? "control correcto" : "controles correctos"} · ${input.unverifiable} ${input.unverifiable === 1 ? "control no verificable" : "controles no verificables"}`;
  }
  return `${movements} · ${input.controlsCorrect} ${input.controlsCorrect === 1 ? "control correcto" : "controles correctos"} · Sin diferencias detectadas`;
}

function emptySummary(status: ControlStatus, movements: number): ControlSummary {
  return {
    status,
    statusLabel: STATUS_LABEL[status],
    movements,
    controlsDone: 0,
    controlsCorrect: 0,
    differences: 0,
    unverifiable: 0,
    headline: headlineFor({ status, movements, controlsCorrect: 0, differences: 0, unverifiable: 0 }),
    issues: [],
  };
}

export function needsControlAttention(status: ControlStatus): boolean {
  return status === "diferencias" || status === "parcial" || status === "no-verificable" || status === "no-convertido";
}

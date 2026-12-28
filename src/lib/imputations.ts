import type { Imputation } from "@/lib/store";
import type { Movement, StatementResult } from "@/lib/types";

export function applyImputations(movements: Movement[], rules: Imputation[]): Movement[] {
  if (rules.length === 0) return movements;
  const ordered = sortRules(rules);
  return movements.map((movement) => {
    if (movement.account) return movement;
    const haystack = normalize(movement.description);
    const match = ordered.find((rule) => haystack.includes(normalize(rule.pattern)));
    return match ? { ...movement, account: match.account } : { ...movement, account: movement.account ?? null };
  });
}

export function applyImputationsToStatements(statements: StatementResult[], rules: Imputation[]): StatementResult[] {
  return statements.map((statement) => ({
    ...statement,
    movements: applyImputations(statement.movements, rules),
  }));
}

export function assignAccount(
  statements: StatementResult[],
  description: string,
  account: string,
): StatementResult[] {
  const needle = normalize(description);
  return statements.map((statement) => ({
    ...statement,
    movements: statement.movements.map((movement) =>
      normalize(movement.description) === needle ? { ...movement, account } : movement,
    ),
  }));
}

export function countMatchingMovements(statements: StatementResult[], pattern: string): number {
  const needle = normalize(pattern);
  if (!needle) return 0;
  return statements.reduce(
    (sum, statement) =>
      sum + statement.movements.filter((movement) => normalize(movement.description).includes(needle)).length,
    0,
  );
}

export function countExactMovements(statements: StatementResult[], description: string): number {
  const needle = normalize(description);
  if (!needle) return 0;
  return statements.reduce(
    (sum, statement) =>
      sum + statement.movements.filter((movement) => normalize(movement.description) === needle).length,
    0,
  );
}

export function rulesForUpload(rules: Imputation[], clientId: string | null): Imputation[] {
  return rules.filter((rule) => rule.clientId === null || rule.clientId === clientId);
}

export function sortRules(rules: Imputation[]): Imputation[] {
  return [...rules].sort((left, right) => {
    const leftScope = left.clientId ? 0 : 1;
    const rightScope = right.clientId ? 0 : 1;
    if (leftScope !== rightScope) return leftScope - rightScope;
    if (right.pattern.length !== left.pattern.length) return right.pattern.length - left.pattern.length;
    return left.createdAt.localeCompare(right.createdAt);
  });
}

export function normalizeImputationText(value: string): string {
  return normalize(value);
}

function normalize(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim();
}

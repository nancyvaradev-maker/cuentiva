import ExcelJS from "exceljs";

import { roundMoney } from "@/lib/money";
import type { StatementResult } from "@/lib/types";

export async function buildExcel(statements: StatementResult[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Cuentiva";
  workbook.created = new Date();

  statements.forEach((statement, index) => {
    if (statement.kind === "tarjeta") {
      writeCardSheet(workbook, statement, index);
      return;
    }
    writeAccountSheet(workbook, statement, index);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function writeAccountSheet(workbook: ExcelJS.Workbook, statement: StatementResult, index: number) {
  const sheet = workbook.addWorksheet(sheetName(statement, index));
  sheet.columns = [
    { header: "Fecha", key: "date", width: 14 },
    { header: "Descripción", key: "description", width: 42 },
    { header: "Débito", key: "debit", width: 16 },
    { header: "Crédito", key: "credit", width: 16 },
    { header: "Importe", key: "amount", width: 16 },
    { header: "Saldo", key: "balance", width: 16 },
    { header: "Control", key: "control", width: 16 },
    { header: "Diferencia", key: "diff", width: 14 },
    { header: "Imputación", key: "account", width: 24 },
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.addRow({ date: "", description: `Banco: ${statement.bankLabel}` });
  sheet.addRow({ date: "", description: "Tipo: extracto de cuenta" });
  sheet.addRow({ date: "", description: `Archivo: ${statement.filename}` });
  if (statement.openingBalance !== null) {
    sheet.addRow({
      date: "",
      description: "Saldo anterior",
      balance: statement.openingBalance,
    });
  }

  for (const movement of statement.movements) {
    sheet.addRow({
      date: movement.date,
      description: movement.description,
      debit: movement.debit,
      credit: movement.credit,
      amount: movement.amount,
      balance: movement.balance,
      control: movement.balanceOk === null ? "No verificable" : movement.balanceOk ? "OK" : "Revisar",
      diff: movement.balanceDiff,
      account: movement.account ?? "",
    });
  }

  for (const key of ["debit", "credit", "amount", "balance", "diff"]) {
    sheet.getColumn(key).numFmt = "#,##0.00";
  }
}

function writeCardSheet(workbook: ExcelJS.Workbook, statement: StatementResult, index: number) {
  const sheet = workbook.addWorksheet(sheetName(statement, index));
  const payments = roundMoney(
    statement.movements.reduce((sum, movement) => sum + Math.min(movement.pesos ?? 0, 0), 0),
  );
  const purchases = roundMoney(
    statement.movements.reduce((sum, movement) => sum + Math.max(movement.pesos ?? 0, 0), 0),
  );
  const dollars = roundMoney(
    statement.movements.reduce((sum, movement) => sum + (movement.dollars ?? 0), 0),
  );

  sheet.columns = [
    { header: "Fecha", key: "date", width: 14 },
    { header: "Descripción", key: "description", width: 42 },
    { header: "Cupón", key: "coupon", width: 12 },
    { header: "Cuotas", key: "installment", width: 12 },
    { header: "Concepto", key: "concept", width: 14 },
    { header: "Pesos", key: "pesos", width: 16 },
    { header: "Dólares", key: "dollars", width: 14 },
    { header: "Imputación", key: "account", width: 24 },
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.spliceRows(1, 0, ["Banco", statement.bankLabel]);
  sheet.spliceRows(2, 0, ["Tarjeta", statement.cardLabel ?? "Tarjeta no identificada"]);
  sheet.spliceRows(3, 0, ["Tipo", "Resumen de tarjeta"]);
  sheet.spliceRows(4, 0, ["Archivo", statement.filename]);
  sheet.spliceRows(5, 0, ["Saldo anterior", statement.openingBalance]);
  sheet.spliceRows(6, 0, ["Pagos y créditos", payments]);
  sheet.spliceRows(7, 0, ["Consumos", purchases]);
  sheet.spliceRows(8, 0, ["Dólares", dollars]);
  sheet.spliceRows(9, 0, ["Saldo actual", statement.closingBalance]);
  sheet.spliceRows(10, 0, [
    "Control de cierre",
    statement.mismatchCount > 0 ? "Revisar" : statement.verifiedCount > 0 ? "Cierre OK" : "Sin control",
  ]);
  sheet.spliceRows(11, 0, []);

  sheet.getRow(12).font = { bold: true };
  sheet.getRow(12).values = ["Fecha", "Descripción", "Cupón", "Cuotas", "Concepto", "Pesos", "Dólares", "Imputación"];

  for (const movement of statement.movements) {
    sheet.addRow({
      date: movement.date,
      description: movement.description,
      coupon: movement.coupon ?? "",
      installment: movement.installment ?? "",
      concept: movement.concept === "pago" ? "Pago" : "Consumo",
      pesos: movement.pesos,
      dollars: movement.dollars,
      account: movement.account ?? "",
    });
  }

  for (const rowNumber of [5, 6, 7, 8, 9]) {
    sheet.getRow(rowNumber).getCell(2).numFmt = "#,##0.00";
  }
  sheet.getColumn(6).numFmt = "#,##0.00";
  sheet.getColumn(7).numFmt = "#,##0.00";
}

function sheetName(statement: StatementResult, index: number): string {
  const prefix =
    statement.kind === "tarjeta"
      ? `${statement.bankLabel} ${statement.cardLabel ?? "Tarjeta"}`
      : statement.bankLabel;
  const base = `${prefix} ${index + 1}`.replace(/[\\/*?:\[\]]/g, " ").slice(0, 31);
  return base || `Resumen ${index + 1}`;
}

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { demoCardClosing, demoCardMovements, demoCardOpening, demoMovements, demoOpening } from "@/lib/demo-data";
import { formatAmount } from "@/lib/money";

export async function buildSampleStatementPdf(): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.2, 0.29, 0.37);

  let y = 790;
  const write = (text: string, size = 11, useBold = false) => {
    page.drawText(text, { x: 48, y, size, font: useBold ? bold : font, color: ink });
    y -= size + 8;
  };

  write("BANCO GALICIA", 16, true);
  write("Resumen de cuenta corriente - datos de ejemplo");
  write("Periodo 01/10/2026 al 31/10/2026");
  write(`Saldo anterior ${formatAmount(demoOpening)}`);
  y -= 8;
  write("Fecha        Descripcion                         Importe           Saldo", 10, true);

  for (const movement of demoMovements) {
    const amount = formatAmount(movement.amount);
    const balance = formatAmount(movement.balance);
    write(
      `${movement.date}  ${movement.description.padEnd(32, " ")}  ${amount.padStart(12, " ")}  ${balance.padStart(12, " ")}`,
      10,
    );
  }

  y -= 10;
  write("Documento de ejemplo generado por Cuentiva. No corresponde a una cuenta real.", 9);
  return pdf.save();
}

export async function buildSampleCardPdf(): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.2, 0.29, 0.37);

  let y = 790;
  const write = (text: string, size = 11, useBold = false) => {
    page.drawText(text, { x: 48, y, size, font: useBold ? bold : font, color: ink });
    y -= size + 8;
  };

  write("BBVA", 16, true);
  write("Tarjetas de Credito");
  write("Resumen con vencimiento");
  write("Visa Platinum - datos de ejemplo");
  write(`Saldo anterior ${demoCardOpening.toFixed(2).replace(".", ",")}`);
  write(`Pago minimo 25.000,00`);
  y -= 8;
  write("FECHA DESCRIPCION NRO. CUPON PESOS DOLARES", 10, true);

  for (const movement of demoCardMovements) {
    write(`${movement.date} ${movement.description} ${movement.amount}`, 10);
  }

  y -= 8;
  write(`Saldo actual ${demoCardClosing.toFixed(2).replace(".", ",")}`);
  write("Documento de ejemplo generado por Cuentiva. No corresponde a una tarjeta real.", 9);
  return pdf.save();
}

export async function buildUnsupportedPdf(): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  page.drawText("Este PDF no es un extracto bancario.", {
    x: 48,
    y: 760,
    size: 14,
    font,
    color: rgb(0.2, 0.29, 0.37),
  });
  page.drawText("No tiene movimientos, fechas ni saldos para convertir.", {
    x: 48,
    y: 736,
    size: 12,
    font,
    color: rgb(0.2, 0.29, 0.37),
  });
  return pdf.save();
}

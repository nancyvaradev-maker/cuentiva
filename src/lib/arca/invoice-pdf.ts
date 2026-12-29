import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

import { invoiceQrUrl } from "@/lib/arca/qr";
import type { Invoice } from "@/lib/billing-store";

const TYPE_LABEL: Record<number, string> = {
  1: "Factura A",
  6: "Factura B",
  11: "Factura C",
};

function money(value: number) {
  return value.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function displayDate(value: string) {
  if (/^\d{8}$/.test(value)) return `${value.slice(6, 8)}/${value.slice(4, 6)}/${value.slice(0, 4)}`;
  return value;
}

export async function buildInvoicePdf(invoice: Invoice): Promise<Uint8Array> {
  if (invoice.status !== "authorized" || !invoice.cae || !invoice.cbteNro || !invoice.issuerCuit) {
    throw new Error("Solo se puede descargar el PDF de un comprobante autorizado.");
  }

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.16, 0.16, 0.2);
  const warn = rgb(0.55, 0.18, 0.18);

  let y = 790;
  const write = (text: string, size = 11, useBold = false, color = ink) => {
    page.drawText(text, { x: 48, y, size, font: useBold ? bold : font, color });
    y -= size + 8;
  };

  if (invoice.environment !== "prod") {
    write("Prueba: no es un comprobante fiscal de producción", 12, true, warn);
    y -= 6;
  }

  write(TYPE_LABEL[invoice.cbteTipo] ?? `Comprobante ${invoice.cbteTipo}`, 18, true);
  write(`Punto de venta ${String(invoice.puntoVenta).padStart(4, "0")}  N° ${String(invoice.cbteNro).padStart(8, "0")}`);
  write(`Fecha ${displayDate(invoice.fecha)}`);
  y -= 8;
  write("Emisor", 12, true);
  write(invoice.issuerName || "Cliente emisor");
  write(`CUIT ${invoice.issuerCuit}`);
  y -= 8;
  write("Receptor", 12, true);
  write(invoice.receptorNombre || "Sin nombre");
  write(`Documento ${invoice.docNro}`);
  y -= 8;
  write(`Neto  $ ${money(invoice.impNeto)}`);
  write(`IVA   $ ${money(invoice.impIva)}`);
  write(`Total $ ${money(invoice.impTotal)}`, 13, true);
  y -= 8;
  write(`CAE ${invoice.cae}`);
  write(`Vencimiento CAE ${invoice.caeVto ? displayDate(invoice.caeVto) : "s/d"}`);
  if (invoice.arcaError) write(`Observaciones: ${invoice.arcaError}`, 10);

  const qrUrl = invoiceQrUrl({
    fecha: invoice.fecha,
    cuit: invoice.issuerCuit,
    puntoVenta: invoice.puntoVenta,
    cbteTipo: invoice.cbteTipo,
    cbteNro: invoice.cbteNro,
    importe: invoice.impTotal,
    docTipo: invoice.docTipo,
    docNro: invoice.docNro,
    cae: invoice.cae,
  });
  const png = await QRCode.toBuffer(qrUrl, { type: "png", margin: 1, width: 140 });
  const image = await pdf.embedPng(png);
  page.drawImage(image, { x: 48, y: 72, width: 110, height: 110 });
  page.drawText("El PDF reproduce el comprobante persistido. No prueba un cobro.", {
    x: 170,
    y: 110,
    size: 9,
    font,
    color: ink,
  });

  return pdf.save();
}

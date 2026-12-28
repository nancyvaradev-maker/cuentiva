import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BillingPanel } from "@/components/billing-panel";
import { getSessionStudio } from "@/lib/session";
import { hasCowork } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Facturación",
};

export default async function FacturacionPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">En desarrollo</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Facturación electrónica</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        Estamos probando la facturación electrónica en el entorno de homologación de ARCA. Todavía no está
        disponible para emitir comprobantes reales desde Cuentiva.
      </p>
      <div className="mt-10">
        <BillingPanel enabled={hasCowork(studio.plan)} />
      </div>
    </div>
  );
}

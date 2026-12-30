import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ArcaLocked } from "@/components/arca-locked";
import { BillingPanel } from "@/components/billing-panel";
import { HeadingWithHelp } from "@/components/help-tip";
import { arcaModulesOpen } from "@/lib/arca/access";
import { getSessionStudio } from "@/lib/session";
import { hasCowork } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Facturación",
};

export default async function FacturacionPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  const open = arcaModulesOpen();

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">ARCA</p>
      <HeadingWithHelp
        className="mt-3"
        title="Facturación electrónica"
        help="Opera en homologación de ARCA. El certificado lo carga el estudio para cada cliente emisor."
      />
      <p className="mt-4 max-w-2xl text-ink/75">
        {open
          ? "Disponible en pruebas. La facturación opera en homologación de ARCA y todavía no emite comprobantes reales. Prueba: no es un comprobante fiscal de producción."
          : "La facturación queda armada, pero todavía no se puede usar. Se habilita cuando esté el certificado de ARCA."}
      </p>
      <div className="mt-10">
        {open ? <BillingPanel enabled={hasCowork(studio.plan)} /> : <ArcaLocked title="Facturación en pausa" />}
      </div>
    </div>
  );
}

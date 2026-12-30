import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ArcaLocked } from "@/components/arca-locked";
import { HeadingWithHelp } from "@/components/help-tip";
import { VepsPanel } from "@/components/veps-panel";
import { arcaModulesOpen } from "@/lib/arca/access";
import { getSessionStudio } from "@/lib/session";
import { hasCowork } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "VEPs",
};

export default async function VepsPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  const open = arcaModulesOpen();

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">ARCA</p>
      <HeadingWithHelp
        className="mt-3"
        title="VEPs"
        help="Preparación manual. Cuentiva no genera el VEP ni paga: el número se carga después de sacarlo en ARCA."
      />
      <p className="mt-4 max-w-2xl text-ink/75">
        {open
          ? "Preparación manual. Este registro no genera un VEP en ARCA ni efectúa un pago. El número se carga después de generarlo en Presentación de DDJJ y Pagos."
          : "Los VEPs quedan armados, pero todavía no se pueden usar. Se habilitan cuando esté el certificado de ARCA."}
      </p>
      <div className="mt-10">
        {open ? <VepsPanel enabled={hasCowork(studio.plan)} /> : <ArcaLocked title="VEPs en pausa" />}
      </div>
    </div>
  );
}

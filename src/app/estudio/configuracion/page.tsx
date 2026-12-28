import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { StudioSettings } from "@/components/studio-settings";
import { getSessionStudio } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Configuración",
};

export default async function ConfiguracionPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Estudio virtual</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Configuración</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        Nombre, CUIT y logo del portal. El cliente ve la marca del estudio cuando abre el enlace.
      </p>
      <div className="mt-10">
        <StudioSettings />
      </div>
    </div>
  );
}

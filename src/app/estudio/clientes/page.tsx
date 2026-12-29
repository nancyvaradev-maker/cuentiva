import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientsPanel } from "@/components/clients-panel";
import { HeadingWithHelp } from "@/components/help-tip";
import { getSessionStudio } from "@/lib/session";
import { hasPortal } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Clientes",
};

export default async function ClientesPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Portal</p>
      <HeadingWithHelp
        className="mt-3"
        title="Clientes del estudio"
        help="Cada cliente tiene un enlace personal. Se lo compartís para que suba extractos o resúmenes sin crear una cuenta."
      />
      <p className="mt-4 max-w-2xl text-ink/75">
        Cada cliente tiene un enlace personal. Se lo compartís para que suba extractos de cuenta o resúmenes
        de tarjeta sin crear una cuenta. Lo que carga llega a la bandeja del estudio, con el Excel para
        descargar.
      </p>
      <div className="mt-10">
        <ClientsPanel portalEnabled={hasPortal(studio.plan)} />
      </div>
    </div>
  );
}

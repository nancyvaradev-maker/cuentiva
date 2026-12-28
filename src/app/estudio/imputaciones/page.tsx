import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ImputationsPanel } from "@/components/imputations-panel";
import { getSessionStudio } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Imputaciones",
};

export default async function ImputacionesPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Reglas</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Imputaciones</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        Asigná una cuenta a los movimientos cuya descripción contenga este texto. Una regla puede valer para
        un cliente o para todos los clientes del estudio. Las reglas anteriores siguen aplicando a todo el estudio.
      </p>
      <div className="mt-10">
        <ImputationsPanel />
      </div>
    </div>
  );
}

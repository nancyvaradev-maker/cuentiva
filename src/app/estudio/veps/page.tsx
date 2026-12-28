import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { VepsPanel } from "@/components/veps-panel";
import { getSessionStudio } from "@/lib/session";
import { hasCowork } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "VEPs",
};

export default async function VepsPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">En desarrollo</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">VEPs</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        Estamos desarrollando el armado y seguimiento de VEPs. Todavía no está disponible.
      </p>
      <div className="mt-10">
        <VepsPanel enabled={hasCowork(studio.plan)} />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { InboxPanel } from "@/components/inbox-panel";
import { getSessionStudio } from "@/lib/session";
import { hasPortal } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Bandeja",
};

export default async function InboxPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Recepción</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Bandeja del estudio</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        Lo que mandaron tus clientes, o lo que subís vos. Se procesa al llegar y queda listo para
        revisar.
      </p>
      <div className="mt-10">
        <InboxPanel portalEnabled={hasPortal(studio.plan)} />
      </div>
    </div>
  );
}

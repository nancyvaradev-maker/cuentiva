import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientLinkActions } from "@/components/client-link-actions";
import { ClientUploads } from "@/components/client-uploads";
import { getSessionStudio } from "@/lib/session";
import { getClientForStudio } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Cliente",
};

export default async function ClientePage({ params }: { params: Promise<{ clientId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");
  const { clientId } = await params;
  const client = await getClientForStudio(studio.id, clientId);
  if (!client) redirect("/estudio/clientes");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Cliente</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{client.name}</h1>
      <p className="mt-2 text-sm text-ink/65">
        {client.cuit ? `CUIT ${client.cuit}` : "Sin CUIT"}
        {client.email ? ` · ${client.email}` : " · Sin correo"}
      </p>
      <ClientLinkActions clientId={client.id} clientName={client.name} />
      <p className="mt-3 font-mono text-xs text-ink/40">{client.id}</p>
      <div className="mt-10">
        <h2 className="text-xl font-semibold">Archivos recibidos</h2>
        <div className="mt-4">
          <ClientUploads clientId={client.id} />
        </div>
      </div>
    </div>
  );
}

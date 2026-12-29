import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientLinkActions } from "@/components/client-link-actions";
import { ClientUploads } from "@/components/client-uploads";
import { HeadingWithHelp } from "@/components/help-tip";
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
      <HeadingWithHelp
        className="mt-3"
        title={client.name}
        help="Este es el portal del cliente. Copiá el enlace y compartilo para que suba sus comprobantes. Lo que carga llega a la bandeja."
      />
      <p className="mt-2 text-sm text-ink/65">
        {client.cuit ? `CUIT ${client.cuit}` : "Sin CUIT"}
        {client.email ? ` · ${client.email}` : " · Sin correo"}
      </p>
      <ClientLinkActions clientId={client.id} clientName={client.name} />
      <div className="mt-10">
        <HeadingWithHelp
          as="h2"
          title="Archivos recibidos"
          help="PDF que llegaron de este cliente. Abrilos para revisar los movimientos o bajá el Excel."
        />
        <div className="mt-4">
          <ClientUploads clientId={client.id} />
        </div>
      </div>
    </div>
  );
}

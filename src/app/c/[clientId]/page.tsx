import type { Metadata } from "next";

import { PortalUpload } from "@/components/portal-upload";
import { getClient, getStudio, hasPortal } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Subir extracto",
};

export default async function PortalPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  const client = await getClient(clientId);
  const studio = client ? await getStudio(client.studioId) : null;

  if (!client || !studio || !hasPortal(studio.plan)) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <h1 className="text-3xl font-semibold">Este enlace no está disponible</h1>
        <p className="mt-3 text-ink/70">Pedile al estudio un enlace nuevo para subir el extracto.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      {studio.logoExt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/portal/${client.id}/logo`}
          alt={`Logo de ${studio.name}`}
          className="mb-6 h-14 w-auto rounded-lg border border-line bg-white p-2"
        />
      ) : null}
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">{studio.name}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Subí tus resúmenes para {studio.name}.</h1>
      <p className="mt-4 text-lg text-ink/75">
        Elegí extracto de cuenta o resumen de tarjeta y cargá el PDF digital que descargaste del
        homebanking. No necesitás registrarte.
      </p>
      <p className="mt-2 text-sm text-ink/60">Cliente: {client.name}</p>
      <div className="mt-10">
        <PortalUpload clientId={client.id} />
      </div>
    </div>
  );
}

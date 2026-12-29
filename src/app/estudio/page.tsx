import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { HeadingWithHelp, HelpTip } from "@/components/help-tip";
import { LogoutButton } from "@/components/logout-button";
import { summarizeUpload } from "@/lib/controls";
import { getSessionStudio } from "@/lib/session";
import { planName } from "@/lib/site";
import { getUsage, hasPortal, listClients, listUploads, remainingCredits, TRIAL_CONVERSIONS } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Estudio virtual",
};

export default async function EstudioPage() {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  const clients = await listClients(studio.id);
  const uploads = await listUploads(studio.id);
  const usage = await getUsage(studio.id);
  const credits = await remainingCredits(studio);
  const summaries = uploads.map((upload) => summarizeUpload(upload));
  const converted = summaries.filter((summary) => summary.status !== "no-convertido").length;
  const attention = summaries.filter((summary) => summary.status !== "correctos").length;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Estudio virtual</p>
          <HeadingWithHelp
            className="mt-3"
            title={studio.name}
            help="Acá ves el estado del estudio virtual: clientes, archivos en la bandeja, conversiones y si el portal está activo."
          />
          <p className="mt-2 text-ink/70">
            {studio.email} · plan {planName(studio.plan)}
            {studio.cuit ? ` · CUIT ${studio.cuit}` : ""}
          </p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-4">
        <Stat
          label="Clientes"
          value={String(clients.length)}
          help="Cantidad de clientes creados. Cada uno tiene un enlace personal para subir comprobantes."
        />
        <Stat
          label="Bandeja"
          value={String(uploads.length)}
          help="Archivos que llegaron de tus clientes o que subiste vos. Desde ahí revisás el resultado y bajás el Excel."
        />
        <Stat
          label="Conversiones"
          value={String(usage.conversions)}
          help="Conversiones de este mes. En el plan Conversor hay un cupo; en los planes para estudios no hay tope."
        />
        <Stat
          label={credits === null ? "Portal" : "Créditos"}
          value={credits === null ? (hasPortal(studio.plan) ? "Activo" : "Requiere un plan para estudios") : `${credits} de ${TRIAL_CONVERSIONS}`}
          help={
            credits === null
              ? "El portal permite crear clientes y recibir sus PDF en la bandeja. Se habilita con los planes para estudios."
              : "Conversiones que te quedan este mes en el plan Conversor."
          }
        />
      </div>

      {uploads.length === 0 && hasPortal(studio.plan) ? (
        <div className="mt-8 rounded-3xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold">Sumá el primer archivo</h2>
          <p className="mt-2 text-ink/70">
            Creá un cliente, compartí su enlace o subí el PDF vos en la bandeja. Lo que llega queda listo
            para revisar y bajar el Excel.
          </p>
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/estudio/inbox" className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Abrir bandeja
        </Link>
        <Link href="/estudio/clientes" className="rounded-full border border-line bg-white px-4 py-2 text-sm">
          Crear cliente
        </Link>
        <Link href="/estudio/configuracion" className="rounded-full border border-line bg-white px-4 py-2 text-sm">
          Configuración del portal
        </Link>
      </div>
      <p className="mt-6 text-sm text-ink/55">
        {converted === 1 ? "1 archivo convertido listo para descargar." : `${converted} archivos convertidos listos para descargar.`}
        {attention > 0
          ? ` ${attention} ${attention === 1 ? "requiere atención por sus controles." : "requieren atención por sus controles."}`
          : ""}
      </p>
    </div>
  );
}

function Stat({ label, value, help }: { label: string; value: string; help: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45">
        {label}
        <HelpTip text={help} />
      </p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

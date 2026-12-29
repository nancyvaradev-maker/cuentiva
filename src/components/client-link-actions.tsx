"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { HelpTip } from "@/components/help-tip";

export function ClientLinkActions({ clientId, clientName }: { clientId: string; clientName: string }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = `${origin}/c/${clientId}`;

  async function remove() {
    setError(null);
    setDeleting(true);
    const response = await fetch(`/api/clients/${clientId}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    setDeleting(false);
    if (!response.ok) {
      setError(data.error ?? "No pude eliminar el cliente.");
      return;
    }
    router.push("/estudio/clientes");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-3">
      <p className="flex max-w-2xl items-start gap-2 text-sm text-ink/75">
        <span>
          Este enlace es el portal de {clientName}. El cliente lo abre, elige extracto de cuenta o resumen de
          tarjeta y sube el PDF. No necesita usuario ni contraseña. Lo que carga llega a la bandeja del estudio.
        </span>
        <HelpTip text="Copiá este enlace y mandáselo al cliente. Si eliminás el cliente, el enlace deja de funcionar. Los archivos que ya llegaron quedan en la bandeja." />
      </p>
      <p className="break-all font-mono text-xs text-ink/50">{link}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white"
          onClick={async () => {
            await navigator.clipboard.writeText(`${window.location.origin}/c/${clientId}`);
            setCopied(true);
          }}
        >
          {copied ? "Enlace copiado" : "Copiar enlace"}
        </button>
        <a href={`/c/${clientId}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm">
          Abrir portal
        </a>
        {pendingDelete ? null : (
          <button
            type="button"
            className="rounded-full border border-line bg-white px-4 py-2 text-sm text-warn hover:border-warn"
            onClick={() => setPendingDelete(true)}
          >
            Eliminar cliente
          </button>
        )}
      </div>
      {pendingDelete ? (
        <div className="rounded-2xl bg-paper px-4 py-3">
          <p className="text-sm text-ink/80">
            ¿Eliminar a {clientName}? El enlace deja de funcionar. Los archivos que ya llegaron quedan en la
            bandeja.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={deleting}
              className="rounded-full bg-warn px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
              onClick={() => void remove()}
            >
              {deleting ? "Eliminando…" : "Sí, eliminar"}
            </button>
            <button
              type="button"
              className="rounded-full border border-line bg-white px-3 py-1.5 text-sm"
              onClick={() => setPendingDelete(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : null}
      {error ? <p className="text-sm text-warn">{error}</p> : null}
      <p className="sr-only" aria-live="polite">
        {copied ? `Enlace de ${clientName} copiado.` : ""}
      </p>
    </div>
  );
}

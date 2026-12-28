"use client";

import { useState } from "react";

export function ClientLinkActions({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-6 flex flex-wrap gap-2">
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
      <p className="sr-only" aria-live="polite">
        {copied ? `Enlace de ${clientName} copiado.` : ""}
      </p>
    </div>
  );
}

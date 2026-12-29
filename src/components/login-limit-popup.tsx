"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function LoginLimitPopup() {
  const searchParams = useSearchParams();
  const limited = searchParams.get("motivo") === "limite";
  const [open, setOpen] = useState(limited);

  useEffect(() => {
    setOpen(limited);
  }, [limited]);

  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-5" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="limite-titulo"
        className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-lg"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Estudio virtual</p>
        <h2 id="limite-titulo" className="mt-3 text-2xl font-semibold tracking-tight">
          Probá todas las funcionalidades
        </h2>
        <p className="mt-3 text-ink/75">
          Probá todas las funcionalidades disponibles, sin límites y gratis. Estamos en beta.
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-6 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink"
        >
          Entrar
        </button>
      </div>
    </div>
  );
}

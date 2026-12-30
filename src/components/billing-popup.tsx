"use client";

import { useEffect } from "react";

export type BillingPopupState = {
  kind: "ok" | "error" | "confirm";
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm?: () => void;
};

export function BillingPopup({
  popup,
  onClose,
}: {
  popup: BillingPopupState | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!popup) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [popup, onClose]);

  if (!popup) return null;

  const tone =
    popup.kind === "ok" ? "text-ok" : popup.kind === "error" ? "text-warn" : "text-violet-deep";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-5 animate-popup-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="facturacion-popup-titulo"
        className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-lg animate-popup-card"
        onClick={(event) => event.stopPropagation()}
      >
        <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${tone}`}>
          {popup.kind === "ok" ? "Listo" : popup.kind === "error" ? "No se pudo" : "Confirmá"}
        </p>
        <h2 id="facturacion-popup-titulo" className="mt-3 text-2xl font-semibold tracking-tight">
          {popup.title}
        </h2>
        <p className="mt-3 text-ink/75">{popup.message}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {popup.kind === "confirm" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  popup.onConfirm?.();
                }}
                className="inline-flex cursor-pointer rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-ink hover:shadow-md active:scale-[0.98]"
              >
                {popup.confirmLabel ?? "Continuar"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer rounded-full border border-line px-4 py-2 text-sm transition duration-150 hover:border-violet hover:bg-paper active:scale-[0.98]"
              >
                Cancelar
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-ink hover:shadow-md active:scale-[0.98]"
            >
              Entendido
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

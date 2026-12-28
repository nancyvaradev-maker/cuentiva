"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { ControlSummary } from "@/lib/controls";

type UploadRow = {
  id: string;
  filename: string;
  kind: "cuenta" | "tarjeta";
  status: "ok" | "error";
  error: string | null;
  createdAt: string;
  bankLabel: string | null;
  cardLabel: string | null;
  movements: number;
  controls: ControlSummary;
};

export function ClientUploads({ clientId }: { clientId: string }) {
  const [uploads, setUploads] = useState<UploadRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void fetch(`/api/clients/${clientId}`)
      .then((response) => response.json())
      .then((data: { uploads?: UploadRow[] }) => {
        setUploads(data.uploads ?? []);
        setLoaded(true);
      });
  }, [clientId]);

  if (!loaded) return <p className="text-sm text-ink/65">Cargando archivos…</p>;

  if (uploads.length === 0) {
    return (
      <p className="text-sm text-ink/65">
        Todavía no recibiste archivos de este cliente. Compartile su enlace o cargá un PDF desde la bandeja.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {uploads.map((upload) => (
        <li key={upload.id} className="rounded-2xl border border-line bg-white p-5">
          <Link href={`/estudio/inbox/${upload.id}`} className="font-medium hover:text-violet-deep">
            {upload.filename}
          </Link>
          <p className="mt-1 text-sm text-ink/65">
            {upload.kind === "tarjeta" ? "Resumen de tarjeta" : "Extracto de cuenta"}
            {upload.bankLabel ? ` · ${upload.bankLabel}` : ""}
            {upload.cardLabel ? ` · ${upload.cardLabel}` : ""}
            {upload.status === "ok"
              ? ` · ${upload.movements} ${upload.movements === 1 ? "movimiento" : "movimientos"} · ${upload.controls.statusLabel}`
              : ` · No convertido · ${upload.error}`}
          </p>
          <p className="mt-1 text-xs text-ink/45">{new Date(upload.createdAt).toLocaleString("es-AR")}</p>
          {upload.status === "ok" ? (
            <a
              href={`/api/uploads/${upload.id}/excel`}
              className="mt-3 inline-flex rounded-full bg-violet-deep px-3 py-1.5 text-sm text-white"
            >
              Descargar Excel
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

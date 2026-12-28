"use client";

import { useState } from "react";

type FileResult = { filename: string; ok: boolean; error: string | null };

export function PortalUpload({ clientId }: { clientId: string }) {
  const [kind, setKind] = useState<"cuenta" | "tarjeta">("cuenta");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<FileResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: File[]) {
    setBusy(true);
    setError(null);
    setResults(null);
    const body = new FormData();
    body.append("kind", kind);
    files.forEach((file) => body.append("files", file));
    const response = await fetch(`/api/portal/${clientId}`, { method: "POST", body });
    const data = (await response.json()) as {
      error?: string | null;
      partial?: boolean;
      files?: FileResult[];
    };
    setBusy(false);
    if (data.files?.length) {
      setResults(data.files);
      if (!response.ok && !data.partial) setError(data.error ?? "No pude subir el archivo.");
      return;
    }
    if (!response.ok) {
      setError(data.error ?? "No pude subir el archivo.");
    }
  }

  const allOk = results?.every((file) => file.ok) ?? false;
  const someOk = results?.some((file) => file.ok) ?? false;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ["cuenta", "Extracto de cuenta"],
          ["tarjeta", "Resumen de tarjeta"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setKind(value as "cuenta" | "tarjeta")}
            className={`rounded-full px-4 py-2 text-sm ${
              kind === value ? "bg-violet-deep text-white" : "border border-line bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="block cursor-pointer rounded-3xl border border-dashed border-violet/50 bg-white p-8 text-center">
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) void upload(files);
            event.target.value = "";
          }}
        />
        <p className="text-lg font-medium">Elegí uno o más PDF</p>
        <p className="mt-2 text-sm text-ink/65">PDF digital, hasta 5 archivos y 8 MB cada uno.</p>
      </label>
      {busy ? <p className="text-sm text-ink/70">Estamos recibiendo y procesando los archivos…</p> : null}
      {results ? (
        <div className="space-y-2 rounded-2xl border border-line bg-white p-4 text-sm">
          {allOk ? (
            <p className="text-ok">
              {results.length === 1
                ? "Recibimos tu archivo y lo procesamos. El resultado ya está disponible para tu estudio."
                : "Recibimos tus archivos y los procesamos. Los resultados ya están disponibles para tu estudio."}
            </p>
          ) : someOk ? (
            <p>Algunos archivos se procesaron y otros no. Revisá el detalle y volvé a intentar los que fallaron.</p>
          ) : (
            <p className="text-warn">No pudimos procesar los archivos. Podés intentar de nuevo.</p>
          )}
          <ul className="space-y-1 text-ink/75">
            {results.map((file) => (
              <li key={file.filename}>
                {file.filename}: {file.ok ? "procesado" : file.error}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {error && !results ? <p className="text-sm text-warn">{error}</p> : null}
    </div>
  );
}

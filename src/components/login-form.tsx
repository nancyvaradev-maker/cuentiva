"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  googleEnabled,
  allowLocalLogin,
}: {
  googleEnabled: boolean;
  allowLocalLogin: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "google" ? "No pude completar el ingreso con Google." : null,
  );
  const [busy, setBusy] = useState(false);

  async function enterLocal(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const response = await fetch("/api/auth/local", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "No pude entrar.");
      return;
    }
    router.push("/estudio");
    router.refresh();
  }

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-white p-6">
      {googleEnabled ? (
        <a
          href="/api/auth/google"
          className="flex w-full items-center justify-center rounded-full bg-violet-deep px-4 py-3 text-sm font-medium text-white hover:bg-ink"
        >
          Continuar con Google
        </a>
      ) : (
        <p className="rounded-2xl bg-paper px-4 py-3 text-sm text-ink/70">
          El ingreso con Google queda listo cuando cargues `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
          Mientras tanto podés entrar con el mail del estudio.
        </p>
      )}

      {allowLocalLogin ? (
      <form onSubmit={enterLocal} className="space-y-3">
        <label className="block text-sm">
          Nombre del estudio
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            placeholder="Nombre del estudio"
          />
        </label>
        <label className="block text-sm">
          Mail
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            placeholder="hola@estudio.com"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-violet"
        >
          {busy ? "Entrando…" : "Entrar al estudio"}
        </button>
      </form>
      ) : null}
      {error ? <p className="text-sm text-warn">{error}</p> : null}
    </div>
  );
}

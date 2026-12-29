"use client";

import { useEffect, useState } from "react";

import { HelpTip } from "@/components/help-tip";

type ImputationRow = {
  id: string;
  pattern: string;
  account: string;
  clientId: string | null;
  clientName: string | null;
};

type ClientOption = { id: string; name: string };

export function ImputationsPanel() {
  const [rows, setRows] = useState<ImputationRow[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [pattern, setPattern] = useState("");
  const [account, setAccount] = useState("");
  const [clientId, setClientId] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/imputations");
    const data = (await response.json()) as {
      imputations?: ImputationRow[];
      clients?: ClientOption[];
      error?: string;
    };
    if (!response.ok) {
      setError(data.error ?? "No pude leer las imputaciones.");
      return;
    }
    setRows(data.imputations ?? []);
    setClients(data.clients ?? []);
  }

  useEffect(() => {
    void fetch("/api/imputations")
      .then(async (response) => {
        const data = (await response.json()) as {
          imputations?: ImputationRow[];
          clients?: ClientOption[];
          error?: string;
        };
        if (!response.ok) {
          setError(data.error ?? "No pude leer las imputaciones.");
          return;
        }
        setRows(data.imputations ?? []);
        setClients(data.clients ?? []);
      })
      .catch(() => setError("No pude leer las imputaciones."));
  }, []);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/imputations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pattern, account, clientId: clientId || null }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "No pude guardar la regla.");
      return;
    }
    setPattern("");
    setAccount("");
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/imputations?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <p className="flex items-center gap-2 text-sm text-ink/75">
          Asigná una cuenta a los movimientos cuya descripción contenga este texto.
          <HelpTip text="La regla se aplica a los próximos archivos. Si varias coinciden, primero vale la del cliente, después la del estudio y, en el mismo alcance, el texto más largo." />
        </p>
        <label className="block text-sm">
          Texto que debe contener la descripción
          <input
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            required
          />
        </label>
        <label className="block text-sm">
          Cuenta contable
          <input
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            required
          />
        </label>
        <label className="block text-sm">
          Alcance
          <select
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
          >
            <option value="">Todos los clientes del estudio</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                Solo {client.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-ink/65">
          {clientId
            ? "La regla se aplicará a los próximos archivos de este cliente."
            : "Se aplicará a todos los clientes del estudio."}{" "}
          Si varias reglas coinciden, primero vale la del cliente, después la del estudio y, dentro del mismo
          alcance, el texto más largo. Las reglas anteriores siguen valiendo para todo el estudio.
        </p>
        <button type="submit" className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Guardar regla de imputación
        </button>
      </form>
      {error ? <p className="text-sm text-warn">{error}</p> : null}
      {rows.length === 0 ? (
        <p className="text-sm text-ink/65">Todavía no hay reglas de imputación. Podés crearlas acá o desde un archivo.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
              <div>
                <p>
                  <span className="font-medium">{row.pattern}</span>
                  <span className="text-ink/55"> → {row.account}</span>
                </p>
                <p className="mt-1 text-sm text-ink/60">
                  {row.clientId ? `Solo ${row.clientName ?? "este cliente"}` : "Todos los clientes del estudio"}
                </p>
              </div>
              <button type="button" className="text-sm text-ink/65 hover:text-warn" onClick={() => void remove(row.id)}>
                Borrar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { HelpTip } from "@/components/help-tip";

type ClientRow = {
  id: string;
  name: string;
  cuit: string | null;
  email: string | null;
  uploads: number;
  lastUploadAt: string | null;
};

export function ClientsPanel({ portalEnabled }: { portalEnabled: boolean }) {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [name, setName] = useState("");
  const [cuit, setCuit] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  async function load() {
    const response = await fetch("/api/clients");
    const data = (await response.json()) as { clients?: ClientRow[]; error?: string };
    if (!response.ok) {
      setError(data.error ?? "No pude leer los clientes.");
      return;
    }
    setClients(data.clients ?? []);
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    void fetch("/api/clients")
      .then(async (response) => {
        const data = (await response.json()) as { clients?: ClientRow[]; error?: string };
        if (!response.ok) {
          setError(data.error ?? "No pude leer los clientes.");
          return;
        }
        setClients(data.clients ?? []);
      })
      .catch(() => setError("No pude leer los clientes."));
  }, []);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, cuit, email }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "No pude crear el cliente.");
      return;
    }
    setName("");
    setCuit("");
    setEmail("");
    await load();
  }

  async function remove(client: ClientRow) {
    setError(null);
    setDeleting(client.id);
    const response = await fetch(`/api/clients/${client.id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    setDeleting(null);
    if (!response.ok) {
      setError(data.error ?? "No pude eliminar el cliente.");
      return;
    }
    setPendingDelete(null);
    await load();
  }

  function linkFor(id: string) {
    return `${origin}/c/${id}`;
  }

  if (!portalEnabled) {
    return (
      <div className="rounded-3xl border border-line bg-white p-6">
        <p className="text-ink/75">El portal se habilita con los planes para estudios. El conversor libre sigue disponible.</p>
        <Link href="/precios" className="mt-4 inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Ver condiciones
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <p className="flex items-center gap-2 text-sm text-ink/75">
          Ingresá el nombre del cliente para generar su enlace. Podés agregar CUIT y correo si los necesitás.
          <HelpTip text="Al crear el cliente se genera un enlace personal. Compartilo para que suba sus comprobantes sin usuario ni contraseña." />
        </p>
        <label className="block text-sm">
          Nombre del cliente
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
            required
          />
        </label>
        <label className="block text-sm">
          CUIT (opcional)
          <input
            value={cuit}
            onChange={(event) => setCuit(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Correo de contacto (opcional)
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
          />
        </label>
        <button type="submit" className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Crear cliente y generar enlace
        </button>
      </form>
      {error ? <p className="text-sm text-warn">{error}</p> : null}
      {clients.length === 0 ? (
        <p className="text-sm text-ink/65">Todavía no hay clientes. Cargá el primero para generar su enlace.</p>
      ) : null}
      <ul className="space-y-3">
        {clients.map((client) => (
          <li key={client.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/estudio/clientes/${client.id}`} className="text-lg font-semibold hover:text-violet-deep">
                  {client.name}
                </Link>
                <p className="mt-1 text-sm text-ink/65">
                  {client.cuit ? `CUIT ${client.cuit}` : "Sin CUIT"}
                  {client.email ? ` · ${client.email}` : ""}
                </p>
                <p className="mt-1 text-sm text-ink/65">
                  {client.uploads === 1 ? "1 archivo" : `${client.uploads} archivos`}
                  {client.lastUploadAt ? ` · último ${new Date(client.lastUploadAt).toLocaleString("es-AR")}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-violet"
                  onClick={async () => {
                    await navigator.clipboard.writeText(linkFor(client.id));
                    setCopied(client.id);
                  }}
                >
                  {copied === client.id ? "Enlace copiado" : "Copiar enlace"}
                </button>
                <a
                  href={linkFor(client.id)}
                  className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-violet"
                >
                  Abrir portal
                </a>
                {pendingDelete === client.id ? null : (
                  <button
                    type="button"
                    className="rounded-full border border-line px-3 py-1.5 text-sm text-warn hover:border-warn"
                    onClick={() => setPendingDelete(client.id)}
                  >
                    Eliminar cliente
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm text-ink/70">
              Este enlace es el portal de {client.name}. Lo abre, elige cuenta o tarjeta y sube el PDF. No
              necesita usuario ni contraseña.
            </p>
            <p className="mt-2 break-all font-mono text-xs text-ink/50">{linkFor(client.id)}</p>
            {pendingDelete === client.id ? (
              <div className="mt-4 rounded-2xl bg-paper px-4 py-3">
                <p className="text-sm text-ink/80">
                  ¿Eliminar a {client.name}? El enlace deja de funcionar. Los archivos que ya llegaron quedan
                  en la bandeja.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={deleting === client.id}
                    className="rounded-full bg-warn px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
                    onClick={() => void remove(client)}
                  >
                    {deleting === client.id ? "Eliminando…" : "Sí, eliminar"}
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-line px-3 py-1.5 text-sm"
                    onClick={() => setPendingDelete(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : null}
            <p className="sr-only" aria-live="polite">
              {copied === client.id ? `Enlace de ${client.name} copiado.` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

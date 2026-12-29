"use client";

import { useEffect, useState } from "react";

import { HelpTip, useHelp } from "@/components/help-tip";
import { planName } from "@/lib/site";
import type { PlanId } from "@/lib/types";

type StudioResponse = {
  studio: { name: string; cuit: string | null; plan: PlanId; email: string; helpEnabled: boolean };
  usage: { conversions: number; files: number };
  credits: number | null;
  trialLimit: number;
  logoUrl: string | null;
};

export function StudioSettings() {
  const { enabled: helpEnabled, setEnabled: setHelpEnabled } = useHelp();
  const [data, setData] = useState<StudioResponse | null>(null);
  const [name, setName] = useState("");
  const [cuit, setCuit] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [logoVersion, setLogoVersion] = useState(0);
  const [savingHelp, setSavingHelp] = useState(false);

  async function load() {
    const response = await fetch("/api/studio");
    const payload = (await response.json()) as StudioResponse & { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "No pude leer la configuración.");
      return;
    }
    setData(payload);
    setName(payload.studio.name);
    setCuit(payload.studio.cuit ?? "");
    setHelpEnabled(payload.studio.helpEnabled !== false);
  }

  useEffect(() => {
    void fetch("/api/studio")
      .then(async (response) => {
        const payload = (await response.json()) as StudioResponse & { error?: string };
        if (!response.ok) {
          setError(payload.error ?? "No pude leer la configuración.");
          return;
        }
        setData(payload);
        setName(payload.studio.name);
        setCuit(payload.studio.cuit ?? "");
        setHelpEnabled(payload.studio.helpEnabled !== false);
      })
      .catch(() => setError("No pude leer la configuración."));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(null);
    const response = await fetch("/api/studio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, cuit }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "No pude guardar.");
      return;
    }
    setSaved("Datos del estudio guardados.");
    await load();
  }

  async function uploadLogo(file: File) {
    setError(null);
    setSaved(null);
    const body = new FormData();
    body.append("logo", file);
    const response = await fetch("/api/studio/logo", { method: "POST", body });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "No pude guardar el logo.");
      return;
    }
    setSaved("Logo actualizado. El portal de clientes ya lo muestra.");
    setLogoVersion((value) => value + 1);
    await load();
  }

  async function saveHelp(disabled: boolean) {
    const nextEnabled = !disabled;
    const previous = helpEnabled;
    setError(null);
    setSaved(null);
    setHelpEnabled(nextEnabled);
    setSavingHelp(true);
    const response = await fetch("/api/studio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ helpEnabled: nextEnabled }),
    });
    const payload = (await response.json()) as { error?: string };
    setSavingHelp(false);
    if (!response.ok) {
      setHelpEnabled(previous);
      setError(payload.error ?? "No pude guardar la ayuda.");
      return;
    }
    setSaved(nextEnabled ? "Ayuda activada." : "Ayuda desactivada. Los signos de pregunta quedan ocultos.");
    await load();
  }

  if (!data) return <p className="text-sm text-ink/65">Cargando configuración…</p>;

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          Estudio y portal
          <HelpTip text="Estos datos se muestran en el enlace personal de cada cliente. El logo es opcional." />
        </h2>
        <p className="text-sm text-ink/70">El nombre y el logo aparecen en el enlace personal de cada cliente.</p>
        {data.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${data.logoUrl}?v=${logoVersion}`} alt="Logo del estudio" className="h-16 w-auto rounded-lg border border-line bg-paper p-2" />
        ) : (
          <p className="text-sm text-ink/55">Todavía no hay logo.</p>
        )}
        <label className="block text-sm">
          Logo PNG, JPG o WEBP, hasta 2 MB
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="mt-2 block w-full text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadLogo(file);
              event.target.value = "";
            }}
          />
        </label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="Nombre del estudio"
          required
        />
        <input
          value={cuit}
          onChange={(event) => setCuit(event.target.value)}
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="CUIT del estudio"
        />
        <button type="submit" className="rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white">
          Guardar
        </button>
      </form>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-xl font-semibold">Ayuda</h2>
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={!helpEnabled}
            disabled={savingHelp}
            onChange={(event) => void saveHelp(event.target.checked)}
          />
          <span>
            <span className="font-medium">Desactivar ayuda</span>
            <span className="mt-1 block text-ink/70">Oculta los signos de pregunta del estudio virtual.</span>
          </span>
        </label>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-xl font-semibold">Plan y consumo</h2>
        <p className="mt-2 text-sm text-ink/70">
          Plan {planName(data.studio.plan)} · {data.usage.conversions} conversiones este mes · {data.usage.files} archivos
        </p>
        <p className="mt-2 text-sm text-ink/70">
          {data.credits === null
            ? "Los planes para estudios no tienen tope de conversiones."
            : `Quedan ${data.credits} de ${data.trialLimit} conversiones del plan Conversor.`}
        </p>
      </section>
      {saved ? <p className="text-sm text-ok">{saved}</p> : null}
      {error ? <p className="text-sm text-warn">{error}</p> : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { plans } from "@/lib/site";
import type { PlanId } from "@/lib/types";

type MeResponse = {
  studio: { plan: PlanId } | null;
};

export function PricingPlans() {
  const router = useRouter();
  const [studio, setStudio] = useState<MeResponse["studio"]>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const portalActive = studio?.plan === "freelance" || studio?.plan === "estudio" || studio?.plan === "cowork";

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: MeResponse) => setStudio(data.studio))
      .catch(() => setStudio(null));
  }, []);

  async function activate() {
    if (!studio) {
      router.push("/entrar");
      return;
    }
    setBusy(true);
    setError(null);
    const response = await fetch("/api/plans/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: "estudio" }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "No pude abrir el portal.");
      return;
    }
    router.push("/estudio/clientes");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <article className="rounded-3xl border border-violet-deep bg-white p-6 shadow-[0_18px_40px_-28px_rgba(110,50,233,0.7)]">
        <p className="text-sm font-medium text-violet-deep">Acceso de la beta</p>
        <h2 className="mt-3 text-3xl font-semibold">Probá el portal gratis durante la beta.</h2>
        <p className="mt-3 max-w-2xl text-ink/75">
          Creá clientes, compartí sus enlaces y recibí los resultados en la bandeja. Durante esta etapa no se
          realizan cobros.
        </p>
        <ul className="mt-5 space-y-2 text-sm text-ink/80">
          <li>Portal con un enlace personal por cliente</li>
          <li>Bandeja del estudio</li>
          <li>Reglas de imputación por cliente o del estudio</li>
          <li>Excel descargable por archivo</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || portalActive}
            onClick={() => void activate()}
            className="inline-flex rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink disabled:opacity-60"
          >
            {portalActive ? "Portal de prueba activo" : busy ? "Abriendo…" : "Probar el portal"}
          </button>
          <Link
            href="/convertir"
            className="inline-flex rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-violet"
          >
            Probar el conversor
          </Link>
        </div>
      </article>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Referencias de planes</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink/70">
          Estos importes no se cobran en esta beta. Quedan como referencia y no definen las condiciones
          futuras.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className="rounded-3xl border border-line bg-white p-6">
              <p className="text-sm font-medium text-violet-deep">{plan.name}</p>
              <p className="mt-3 text-3xl font-semibold">{plan.price}</p>
              {plan.period ? <p className="mt-1 text-sm text-ink/55">{plan.period}</p> : null}
              <p className="mt-2 text-sm text-ink/70">{plan.detail}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink/80">
                {plan.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      {error ? <p className="text-sm text-warn">{error}</p> : null}
    </div>
  );
}

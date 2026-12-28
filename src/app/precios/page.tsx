import type { Metadata } from "next";

import { PricingPlans } from "@/components/pricing-plans";
import { betaNotice, inDevelopment, planConditions } from "@/lib/site";

export const metadata: Metadata = {
  title: "Precios",
  description: "Cuentiva está en beta. Probá el conversor y el portal para estudios, sin cobro en esta etapa.",
};

export default function PreciosPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Precios</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Probá el portal gratis durante la beta.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/75">{betaNotice}</p>
      <p className="mt-3 max-w-2xl text-ink/70">
        El conversor público no pide cuenta y no tiene un tope mensual. Si entrás al estudio en prueba, esa
        cuenta tiene 5 conversiones exitosas por mes. Los importes de Freelance y Estudio, si aparecen más
        abajo, son referencias para cuando exista el cobro.
      </p>
      <div className="mt-10">
        <PricingPlans />
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">Condiciones de esta beta</h2>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-ink/60">
              <tr>
                <th className="px-4 py-3 font-medium">Condición</th>
                <th className="px-4 py-3 font-medium">Prueba</th>
                <th className="px-4 py-3 font-medium">Freelance</th>
                <th className="px-4 py-3 font-medium">Estudio</th>
              </tr>
            </thead>
            <tbody>
              {planConditions.map((row) => (
                <tr key={row[0]} className="border-b border-line last:border-0">
                  {row.map((cell) => (
                    <td key={cell} className="px-4 py-3 align-top text-ink/80">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">En desarrollo</h2>
        <p className="mt-3 max-w-2xl text-ink/70">
          Estas funciones no se ofrecen como beneficio contratable.
        </p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {inDevelopment.map((item) => (
            <li key={item} className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink/80">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

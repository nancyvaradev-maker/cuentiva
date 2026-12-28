import type { Metadata } from "next";

import { PricingPlans } from "@/components/pricing-plans";
import { planConditions } from "@/lib/site";

export const metadata: Metadata = {
  title: "Precios",
  description: "Planes de Cuentiva para el conversor y el portal de estudios.",
};

export default function PreciosPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Precios</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Planes para estudios.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/75">
        El conversor público no pide cuenta. Con Freelance o Estudio creás clientes, compartís sus enlaces y
        recibís los resultados en la bandeja.
      </p>
      <p className="mt-3 max-w-2xl text-ink/70">
        El conversor público no tiene un tope mensual. Si entrás al estudio con el plan Conversor, esa
        cuenta tiene 5 conversiones exitosas por mes.
      </p>
      <div className="mt-10">
        <PricingPlans />
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">Condiciones de los planes</h2>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-ink/60">
              <tr>
                <th className="px-4 py-3 font-medium">Condición</th>
                <th className="px-4 py-3 font-medium">Conversor</th>
                <th className="px-4 py-3 font-medium">Freelance</th>
                <th className="px-4 py-3 font-medium">Estudio</th>
              </tr>
            </thead>
            <tbody>
              {planConditions.map((row) => (
                <tr key={row[0]} className="border-b border-line last:border-0">
                  {row.map((cell, index) => (
                    <td key={`${row[0]}-${index}`} className="px-4 py-3 align-top text-ink/80">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

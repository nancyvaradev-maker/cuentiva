import type { Metadata } from "next";

import { faqs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "PDF soportados, control de saldos, bandeja del estudio y condiciones de la beta.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">FAQ</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Preguntas frecuentes</h1>
      <dl className="mt-10 divide-y divide-line border-y border-line">
        {faqs.map((item) => (
          <div key={item.q} className="py-5">
            <dt className="font-medium">{item.q}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-ink/70">{item.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

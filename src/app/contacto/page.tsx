import type { Metadata } from "next";

import { product } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escribinos si un resumen no se convierte como esperabas.",
};

export default function ContactoPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Contacto</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">¿Tu resumen no se convierte como esperabas?</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink/75">
        Escribinos indicando el banco, el tipo de resumen y qué diferencia encontraste. Primero te indicamos
        cómo compartir una muestra sin datos sensibles.
      </p>
      <div className="mt-8 rounded-3xl border border-line bg-white p-6">
        <p className="text-sm text-ink/60">Email</p>
        <a href={`mailto:${product.email}`} className="mt-1 block text-2xl font-semibold text-violet-deep">
          {product.email}
        </a>
        {product.emailConfirmed ? null : (
          <p className="mt-4 text-sm leading-relaxed text-ink/70">
            Falta confirmar el correo operativo de Cuentiva. Mientras tanto, este es el contacto publicado.
          </p>
        )}
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          No adjuntes extractos reales por mail si podés evitarlo. Para calibrar, alcanza con un PDF de
          muestra sin datos sensibles, o con el formato del resumen.
        </p>
      </div>
    </div>
  );
}

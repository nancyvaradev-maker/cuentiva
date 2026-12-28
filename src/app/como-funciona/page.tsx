import type { Metadata } from "next";
import Link from "next/link";

import { betaNotice, inDevelopment } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cómo funciona",
  description:
    "Cómo convertir extractos de cuenta y resúmenes de tarjeta, y cómo recibir los archivos de tus clientes.",
};

const convertSteps = [
  {
    title: "Elegí cuenta o tarjeta",
    text: "Hay una carga para extracto de cuenta y otra para resumen de tarjeta. Cada una lee un formato distinto.",
  },
  {
    title: "Subí los PDF",
    text: "Usá el PDF digital del homebanking. Podés cargar hasta 5 archivos por vez, de hasta 8 MB cada uno.",
  },
  {
    title: "Revisá el control",
    text: "En cuentas, Cuentiva controla la cadena de saldos. En tarjetas, controla el cierre del período. Si hay una diferencia, el resultado la marca para revisar.",
  },
  {
    title: "Descargá el Excel",
    text: "La planilla sale con una fila por movimiento e importes como número. Revisala contra el PDF antes de seguir trabajando.",
  },
] as const;

const portalSteps = [
  {
    title: "Creá el cliente",
    text: "Ingresá el nombre del cliente para generar su enlace. Podés agregar CUIT y correo si los necesitás.",
  },
  {
    title: "Compartí el enlace",
    text: "El cliente abre el portal, elige cuenta o tarjeta y sube el PDF. No necesita usuario ni contraseña.",
  },
  {
    title: "Recibí el resultado en la bandeja",
    text: "El archivo aparece en la bandeja del estudio, con cliente, banco, tipo y cantidad de movimientos. También podés subir archivos vos.",
  },
] as const;

export default function ComoFuncionaPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Producto</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Cómo funciona Cuentiva</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink/75">
        Cuentiva convierte tus extractos de cuenta y tarjeta en Excel, con controles para revisar el
        resultado antes de seguir trabajando.
      </p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/65">{betaNotice}</p>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Convertí tus archivos</h2>
        <p className="mt-3 max-w-3xl text-ink/70">
          Este recorrido es el mismo en la prueba y en los planes para estudios. Cambia lo que pasa después:
          si el archivo se descarta o si queda en la bandeja.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {convertSteps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-white p-5">
              <p className="font-mono text-xs text-violet-deep">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Recibí archivos de tus clientes</h2>
        <p className="mt-3 max-w-3xl text-ink/70">
          Con los planes para estudios, cada cliente carga sus archivos y el estudio los recibe ordenados.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {portalSteps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-white p-5">
              <p className="font-mono text-xs text-violet-deep">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 rounded-3xl border border-line bg-white p-6 md:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">Guardá las imputaciones que repetís cada mes</h2>
        <p className="mt-3 max-w-3xl text-ink/70">
          Asigná una cuenta a los movimientos cuya descripción contenga un texto. Podés corregir solo el
          archivo actual, crear una regla para un cliente o crear una regla para todos los clientes del estudio.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">En desarrollo</h2>
        <p className="mt-3 max-w-3xl text-ink/70">
          Estas funciones no forman parte de lo que se prueba hoy como beneficio del plan.
        </p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {inDevelopment.map((item) => (
            <li key={item} className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink/80">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/convertir"
          className="inline-flex rounded-full bg-violet-deep px-5 py-3 text-sm font-medium text-white hover:bg-ink"
        >
          Probar con mi PDF
        </Link>
        <Link
          href="/precios"
          className="inline-flex rounded-full border border-line bg-white px-5 py-3 text-sm font-medium hover:border-violet"
        >
          Ver condiciones de la beta
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";

import { DemoFlow } from "@/components/demo-flow";
import { banks, betaNotice, faqs } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">
              Beta para estudios contables
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-ink lg:text-6xl">
              Tus extractos a Excel, con los saldos bajo control.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/75">
              Convertí extractos bancarios y resúmenes de tarjeta en planillas con una fila por movimiento e
              importes numéricos. Revisá el control de saldos y descargá el Excel para seguir trabajando.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/65">{betaNotice}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/convertir"
                className="rounded-full bg-violet-deep px-5 py-3 text-sm font-medium text-white hover:bg-ink"
              >
                Probar con mi PDF
              </Link>
              <a
                href="#ejemplo"
                className="rounded-full border border-line bg-white px-5 py-3 text-sm font-medium hover:border-violet"
              >
                Ver cómo queda el Excel
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
              <li>Probá sin registrarte</li>
              <li>Cuentas y tarjetas</li>
              <li>Control de saldos</li>
            </ul>
          </div>
          <div id="ejemplo">
            <DemoFlow />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold tracking-tight">Del PDF al Excel controlado, en tres pasos</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["01", "Subís el resumen", "El PDF digital que bajás del homebanking, sin recortar ni copiar a mano."],
            [
              "02",
              "Cuentiva lee y controla",
              "Extraemos los movimientos y verificamos los saldos disponibles en el resumen. En cuentas, controlamos la cadena de saldos; en tarjetas, el cierre del período.",
            ],
            ["03", "Bajás el Excel", "Importes como número, listos para revisar. En el conversor libre, el PDF se descarta."],
          ].map(([n, title, text]) => (
            <li key={n} className="rounded-2xl border border-line bg-white p-5">
              <p className="font-mono text-xs text-violet-deep">{n}</p>
              <h3 className="mt-3 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold tracking-tight">Cada cliente carga sus archivos. Vos los recibís ordenados.</h2>
          <p className="mt-3 max-w-2xl text-ink/70">
            Con los planes para estudios, creá el cliente y compartile su enlace. Puede subir extractos de
            cuenta o resúmenes de tarjeta sin registrarse. En la bandeja del estudio encontrás el resultado y
            descargás el Excel.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Un enlace por cliente", "Cada cliente entra a su portal y sube el extracto o el resumen."],
              ["Bandeja del estudio", "Lo que llega queda ordenado, con banco, tipo de archivo y Excel."],
              ["Con el nombre del estudio", "El portal muestra el estudio y el cliente, sin pedirle registro."],
            ].map(([title, text]) => (
              <article key={title} className="rounded-2xl border border-line bg-paper p-5">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold tracking-tight">Guardá las imputaciones que repetís cada mes</h2>
        <p className="mt-3 max-w-2xl text-ink/70">
          Asigná una cuenta a los movimientos cuya descripción contenga un texto. La regla puede valer para
          un cliente o para todos los clientes del estudio.
        </p>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold tracking-tight">Bancos que reconocemos</h2>
          <p className="mt-3 max-w-2xl text-ink/70">
            Buscamos el nombre del banco o la billetera en el PDF. Reconocerlo no equivale a convertir todos
            sus formatos. Si la tabla de movimientos es legible, igual intentamos armar el Excel.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {banks.map((bank) => (
              <li key={bank.id} className="rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium">
                {bank.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold tracking-tight">Preguntas frecuentes</h2>
        <dl className="mt-8 divide-y divide-line border-y border-line">
          {faqs.slice(0, 4).map((item) => (
            <div key={item.q} className="py-5">
              <dt className="font-medium">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-ink/70">{item.a}</dd>
            </div>
          ))}
        </dl>
        <Link href="/faq" className="mt-6 inline-block text-sm font-medium text-violet-deep hover:text-ink">
          Ver todas las preguntas
        </Link>
      </section>
    </>
  );
}

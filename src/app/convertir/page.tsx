import type { Metadata } from "next";

import { Converter } from "@/components/converter";

export const metadata: Metadata = {
  title: "Convertir",
  description: "Elegí extracto de cuenta o resumen de tarjeta y convertí el PDF digital a Excel.",
};

export default function ConvertirPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Conversor</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">¿Qué querés convertir?</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/75">
        Elegí el tipo de resumen y subí el PDF digital que descargaste del homebanking. Podés cargar hasta 5
        archivos por vez, de hasta 8 MB cada uno. Sin entrar, convertís hasta 2 extractos de cuenta y 2
        resúmenes de tarjeta. El tercero de cualquiera de los dos te pide ingresar. Si entrás al estudio
        virtual, hasta que termine la beta usás el plan Estudio.
      </p>
      <div className="mt-10">
        <Converter />
      </div>
    </div>
  );
}

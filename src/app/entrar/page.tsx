import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { googleEnabled } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entrá al estudio para probar el portal de clientes durante la beta.",
};

export default function EntrarPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Estudio</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Entrá a Cuentiva</h1>
      <p className="mt-4 text-ink/75">
        Con la cuenta del estudio probás el portal, creás clientes y compartís su enlace personal. En esta beta no se realizan cobros.
      </p>
      <div className="mt-8">
        <Suspense>
          <LoginForm googleEnabled={googleEnabled()} />
        </Suspense>
      </div>
    </div>
  );
}

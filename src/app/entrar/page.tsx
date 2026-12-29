import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { LoginLimitPopup } from "@/components/login-limit-popup";
import { googleEnabled, localLoginAllowed } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entrá al estudio virtual para usar el portal de clientes de Cuentiva.",
};

export default function EntrarPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-deep">Estudio virtual</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Entrá a Cuentiva</h1>
      <p className="mt-4 text-ink/75">
        Con la cuenta del estudio usás el portal, creás clientes y compartís el enlace personal a tus
        clientes para que carguen sus comprobantes.
      </p>
      <div className="mt-8">
        <Suspense>
          <LoginLimitPopup />
          <LoginForm googleEnabled={googleEnabled()} allowLocalLogin={localLoginAllowed()} />
        </Suspense>
      </div>
    </div>
  );
}

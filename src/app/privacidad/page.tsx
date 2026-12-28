import type { Metadata } from "next";

import { product } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Cómo Cuentiva trata los PDF, las cuentas del estudio y el portal de clientes.",
};

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-ink/80">
      <h1 className="text-4xl font-semibold tracking-tight text-ink">Privacidad</h1>
      <p>
        En el conversor libre, Cuentiva procesa el PDF en el momento, arma el Excel y descarta el archivo.
        No queda una copia del PDF ni de los movimientos de esa conversión.
      </p>
      <p>
        Si el estudio crea una cuenta, guardamos el mail, el nombre del estudio y el plan. La sesión queda
        en el navegador para que el estudio pueda volver a entrar. El ingreso con Google usa el mail y el
        nombre de esa cuenta.
      </p>
      <p>
        En el portal, el estudio crea un cliente y comparte su enlace personal. Cuando el cliente sube un
        PDF, Cuentiva lo convierte y guarda el resultado para que el estudio lo vea en la bandeja y
        descargue el Excel. El PDF original no se conserva. Si el estudio carga un logo, ese archivo queda
        para mostrarlo en el portal.
      </p>
      <p>
        En esta beta, los resultados del portal quedan en la cuenta del estudio. No hay un plazo automático
        de conservación ni una pantalla para eliminarlos. El envío al Google Drive del estudio todavía no
        está conectado.
      </p>
      <p>Consultas: {product.email}</p>
    </article>
  );
}

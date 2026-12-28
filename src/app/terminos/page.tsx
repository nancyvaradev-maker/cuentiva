import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos",
  description: "Condiciones de uso del conversor, la beta y el portal de clientes de Cuentiva.",
};

export default function TerminosPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-ink/80">
      <h1 className="text-4xl font-semibold tracking-tight text-ink">Términos</h1>
      <p>
        Cuentiva convierte extractos de cuenta y resúmenes de tarjeta en Excel, con controles para revisar
        el resultado. Con los planes para estudios, los clientes pueden subir esos archivos por un enlace
        personal. El resultado hay que revisarlo: la conversión no reemplaza el criterio profesional ni la
        conciliación con los registros contables.
      </p>
      <p>
        Esta versión lee PDF digitales. Un archivo escaneado, protegido o con un formato no reconocido
        puede no convertirse. Reconocer el nombre del banco no garantiza que todos sus formatos se lean
        igual.
      </p>
      <p>
        El estudio es responsable de tener derecho a procesar los documentos que sube, incluidos los de
        sus clientes, y de compartir el enlace del portal solo con quien corresponda.
      </p>
      <p>
        Cuentiva está en beta. Durante esta etapa no se realizan cobros. Los importes publicados son una
        referencia para cuando exista la suscripción.
      </p>
      <p>El servicio se ofrece tal como está, mientras armamos las etapas siguientes del producto.</p>
    </article>
  );
}

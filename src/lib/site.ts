import type { PlanId } from "@/lib/types";

export const product = {
  name: "Cuentiva",
  tagline: "Cuentiva convierte tus extractos de cuenta y tarjeta en Excel, con controles para revisar el resultado antes de seguir trabajando.",
  email: "hola@cuadre.ar",
  emailConfirmed: false,
};

export const betaNotice =
  "Probá el portal gratis durante la beta. Creá clientes, compartí sus enlaces y recibí los resultados en la bandeja. Durante esta etapa no se realizan cobros.";

export const nav = [
  { href: "/", label: "Inicio" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/convertir", label: "Convertir" },
  { href: "/precios", label: "Precios" },
  { href: "/faq", label: "FAQ" },
  { href: "/contacto", label: "Contacto" },
];

export const banks = [
  { id: "galicia", label: "Banco Galicia" },
  { id: "santander", label: "Santander" },
  { id: "bbva", label: "BBVA" },
  { id: "nacion", label: "Banco Nación" },
  { id: "macro", label: "Banco Macro" },
  { id: "mercado-pago", label: "Mercado Pago" },
  { id: "provincia", label: "Banco Provincia" },
  { id: "ciudad", label: "Banco Ciudad" },
  { id: "icbc", label: "ICBC" },
  { id: "hsbc", label: "HSBC" },
  { id: "supervielle", label: "Supervielle" },
  { id: "patagonia", label: "Banco Patagonia" },
  { id: "comafi", label: "Comafi" },
  { id: "hipotecario", label: "Banco Hipotecario" },
  { id: "credicoop", label: "Credicoop" },
  { id: "brubank", label: "Brubank" },
  { id: "naranja-x", label: "Naranja X" },
  { id: "bind", label: "BIND" },
  { id: "bancor", label: "Bancor" },
  { id: "santa-fe", label: "Nuevo Banco de Santa Fe" },
  { id: "entre-rios", label: "Banco Entre Ríos" },
  { id: "corrientes", label: "Banco de Corrientes" },
  { id: "chaco", label: "Nuevo Banco del Chaco" },
  { id: "neuquen", label: "Banco Provincia del Neuquén" },
  { id: "san-juan", label: "Banco San Juan" },
  { id: "la-pampa", label: "Banco de La Pampa" },
  { id: "la-rioja", label: "Banco de La Rioja" },
  { id: "formosa", label: "Banco de Formosa" },
  { id: "santa-cruz", label: "Banco Santa Cruz" },
  { id: "chubut", label: "Banco del Chubut" },
  { id: "tierra-del-fuego", label: "Banco de Tierra del Fuego" },
  { id: "municipal-rosario", label: "Banco Municipal de Rosario" },
  { id: "comercio", label: "Banco de Comercio" },
  { id: "coinag", label: "Coinag" },
  { id: "bica", label: "BICA" },
  { id: "masventas", label: "Masventas" },
  { id: "roela", label: "Banco Roela" },
] as const;

export const faqs = [
  {
    q: "¿Qué PDF puedo subir?",
    a: "El PDF digital del homebanking, con texto seleccionable. En Convertir hay dos cargas: extracto de cuenta y resumen de tarjeta de crédito. Un PDF escaneado o una foto no sirve en esta versión.",
  },
  {
    q: "¿Se guarda una copia de los extractos?",
    a: "El conversor libre procesa el PDF y lo descarta. En el portal, Cuentiva guarda el resultado convertido para que el estudio lo vea en la bandeja. El PDF original no se conserva. En esta beta no hay un plazo automático de borrado: el resultado queda en la cuenta del estudio.",
  },
  {
    q: "¿Cómo funcionan los planes para estudios?",
    a: "El conversor público no pide cuenta y no tiene un tope mensual. Si entrás al estudio en prueba, esa cuenta tiene 5 conversiones exitosas por mes. El portal de clientes se prueba gratis durante la beta: creás el cliente, compartís su enlace personal y recibís el resultado en la bandeja. En esta etapa no se realizan cobros.",
  },
  {
    q: "¿Por qué puede fallar un procesamiento?",
    a: "Porque el PDF no es digital, porque el formato no trae fecha e importe en una tabla legible, o porque se subió un resumen de tarjeta en la carga de cuenta, o al revés.",
  },
  {
    q: "¿Qué pasa si la conversión falla?",
    a: "Cuentiva muestra el motivo y no arma el Excel. Una conversión fallida no consume el cupo de prueba. En el portal, el intento queda registrado en la bandeja para que el estudio lo vea.",
  },
  {
    q: "¿Qué pasa cuando el saldo no cierra?",
    a: "El Excel igual se genera. En la cuenta, la columna Control marca Revisar y muestra la diferencia. En la tarjeta, el cierre del período queda marcado para revisar. Conviene contrastar esas filas con el PDF antes de usar el archivo.",
  },
  {
    q: "¿Qué bancos lee Cuentiva?",
    a: "Reconocemos el nombre de más de 30 bancos y billeteras argentinas, entre ellos Galicia, Santander, BBVA, Nación, Macro, Provincia, Ciudad, ICBC, HSBC, Credicoop, Brubank, Mercado Pago y Naranja X. Reconocer el banco no garantiza que todos sus formatos se lean igual. Si el PDF es tabular, también intentamos leerlo aunque el banco no esté en la lista. Todavía no hay un lector dedicado por cada banco.",
  },
  {
    q: "¿En qué se diferencia de pasar el extracto a mano?",
    a: "Al copiar desde un PDF, los importes pueden quedar como texto y los movimientos pueden separarse en varias filas. Cuentiva organiza los datos en columnas e incluye controles de saldo.",
  },
  {
    q: "¿Qué controla Cuentiva y qué tengo que revisar?",
    a: "Cuentiva verifica la consistencia de los saldos disponibles en el resumen. En cuentas, controla la cadena de saldos. En tarjetas, controla el cierre del período. Ese control ayuda a detectar diferencias, pero no garantiza por sí solo que estén todos los movimientos. Revisá el resultado contra el PDF antes de usarlo.",
  },
  {
    q: "¿Qué trae el Excel?",
    a: "En la cuenta: fecha, descripción, débito, crédito, importe, saldo y control. En la tarjeta: resumen de cierre y una fila por movimiento con cupón, cuotas, concepto, pesos y dólares.",
  },
  {
    q: "¿Cómo suben sus extractos mis clientes?",
    a: "Con el portal: creás el cliente y compartís su enlace personal. El cliente sube el PDF sin usuario. El resultado llega a la bandeja del estudio, con el Excel para descargar. También podés subir archivos vos.",
  },
  {
    q: "¿El cliente necesita una cuenta?",
    a: "No. El enlace alcanza. El estudio sí entra con Google, o con el mail del estudio mientras Google no esté configurado.",
  },
  {
    q: "¿Cómo se aplican las imputaciones?",
    a: "Podés imputar solo el archivo actual, crear una regla para los próximos archivos de un cliente o crear una regla para todos los clientes del estudio. Si varias reglas coinciden, primero vale la del cliente, después la del estudio y, dentro del mismo alcance, el texto más largo. Las reglas anteriores siguen valiendo para todo el estudio.",
  },
  {
    q: "¿Cuánto tiempo se conservan los resultados?",
    a: "En el conversor libre, el PDF y el resultado se descartan al terminar. En el portal, el resultado queda en la bandeja del estudio. Esta beta no borra esos resultados sola y todavía no hay una pantalla para eliminarlos.",
  },
  {
    q: "¿Qué viene después?",
    a: "Cuando termine la beta: cobro de la suscripción, envío de archivos al Drive del estudio, más lectores por banco, facturación en producción y, más adelante, el borrador de asientos a partir de las imputaciones.",
  },
];

export const plans = [
  {
    id: "prueba",
    name: "Prueba",
    price: "Gratis",
    period: "",
    detail: "Para ver el resultado con tus propios resúmenes.",
    items: [
      "Conversor web, sin registrarte",
      "Cuentas y tarjetas",
      "Control de saldos y Excel",
      "Si entrás al estudio: 5 conversiones exitosas por mes",
      "Sin portal de clientes",
    ],
    cta: "Probar con mi PDF",
    href: "/convertir",
    featured: false,
    paid: false,
  },
  {
    id: "freelance",
    name: "Freelance",
    price: "AR$ 9.990",
    period: "+ IVA / mes",
    detail: "Referencia para cuando termine la beta. Hoy el portal se prueba sin cobro.",
    items: [
      "Portal con un enlace personal por cliente",
      "Bandeja del estudio",
      "También podés subir archivos vos",
      "Portal con nombre y logo del estudio",
      "Reglas de imputación por cliente o del estudio",
      "Excel descargable por archivo",
    ],
    cta: "Probar el portal",
    href: "/entrar",
    featured: false,
    paid: true,
  },
  {
    id: "estudio",
    name: "Estudio",
    price: "AR$ 14.990",
    period: "+ IVA / mes",
    detail: "Referencia para cuando termine la beta. Hoy el portal se prueba sin cobro.",
    items: [
      "Todo lo de Freelance",
      "En esta beta no hay tope de clientes ni de conversiones",
      "Mismo portal que Freelance mientras dure la beta",
    ],
    cta: "Probar el portal",
    href: "/entrar",
    featured: true,
    paid: true,
  },
] as const;

export const planConditions = [
  ["Conversor público, sin cuenta", "Sí", "Sí", "Sí"],
  ["Conversiones con la cuenta en prueba", "5 exitosas por mes", "Sin tope en esta beta", "Sin tope en esta beta"],
  ["Archivos por carga", "Hasta 5 PDF, 8 MB cada uno", "Hasta 5 PDF, 8 MB cada uno", "Hasta 5 PDF, 8 MB cada uno"],
  ["Portal, enlace personal y bandeja", "No", "Sí", "Sí"],
  ["Clientes", "No", "Sin tope definido en esta beta", "Sin tope definido en esta beta"],
  ["Nombre y logo en el portal", "No", "Sí", "Sí"],
  ["Reglas de imputación", "No", "Por cliente o del estudio", "Por cliente o del estudio"],
  ["Conservación del resultado", "Se descarta al convertir", "Queda en la bandeja", "Queda en la bandeja"],
  ["Cobro en esta beta", "No", "No", "No"],
] as const;

export const inDevelopment = [
  "Facturación electrónica en homologación de ARCA",
  "Armado y seguimiento de VEPs",
  "Envío de archivos al Drive del estudio",
  "Lectores dedicados por banco",
  "Borrador de asientos a partir de las imputaciones",
] as const;

export function planName(plan: PlanId): string {
  if (plan === "prueba") return "Prueba";
  if (plan === "freelance") return "Freelance";
  if (plan === "estudio" || plan === "cowork") return "Estudio";
  return plan;
}

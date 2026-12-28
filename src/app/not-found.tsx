import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">Esta página no existe</h1>
      <p className="mt-3 text-ink/70">Volvé al inicio o convertí un extracto.</p>
      <Link href="/" className="mt-6 inline-flex text-sm font-medium text-violet-deep">
        Ir al inicio
      </Link>
    </div>
  );
}

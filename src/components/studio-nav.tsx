"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/estudio", label: "Resumen" },
  { href: "/estudio/inbox", label: "Bandeja" },
  { href: "/estudio/clientes", label: "Clientes" },
  { href: "/estudio/imputaciones", label: "Imputaciones" },
  { href: "/estudio/configuracion", label: "Configuración" },
  { href: "/estudio/facturacion", label: "Facturación", locked: true },
  { href: "/estudio/veps", label: "VEPs", locked: true },
];

export function StudioNav({ studioName }: { studioName: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-sm font-medium text-ink">{studioName}</p>
          <nav className="flex flex-wrap gap-2" aria-label="Estudio virtual">
            {LINKS.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                current={isCurrent(pathname, item.href)}
                locked={item.locked}
              />
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

function isCurrent(pathname: string, href: string) {
  return href === "/estudio" ? pathname === "/estudio" : pathname.startsWith(href);
}

function NavLink({
  href,
  label,
  current,
  locked = false,
}: {
  href: string;
  label: string;
  current: boolean;
  locked?: boolean;
}) {
  if (locked) {
    return (
      <span
        aria-disabled="true"
        title="Disponible cuando esté el certificado de ARCA"
        className="cursor-not-allowed rounded-full border border-line bg-paper px-3 py-1.5 text-sm text-ink/40"
      >
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm ${
        current ? "bg-violet-deep text-white" : "border border-line text-ink/75 hover:border-violet"
      }`}
    >
      {label}
    </Link>
  );
}

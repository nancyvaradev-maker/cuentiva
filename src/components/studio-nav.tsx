"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/estudio", label: "Resumen" },
  { href: "/estudio/inbox", label: "Bandeja" },
  { href: "/estudio/clientes", label: "Clientes" },
  { href: "/estudio/imputaciones", label: "Imputaciones" },
  { href: "/estudio/configuracion", label: "Configuración" },
];

const LATER = [
  { href: "/estudio/facturacion", label: "Facturación · en desarrollo" },
  { href: "/estudio/veps", label: "VEPs · en desarrollo" },
];

export function StudioNav({ studioName }: { studioName: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-sm font-medium text-ink">{studioName}</p>
          <nav className="flex flex-wrap gap-2" aria-label="Estudio">
            {LINKS.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} current={isCurrent(pathname, item.href)} />
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs uppercase tracking-[0.14em] text-ink/45">Próximamente</p>
          <nav className="flex flex-wrap gap-2" aria-label="Próximamente">
            {LATER.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} current={isCurrent(pathname, item.href)} muted />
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

function NavLink({ href, label, current, muted = false }: { href: string; label: string; current: boolean; muted?: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm ${
        current
          ? "bg-violet-deep text-white"
          : muted
            ? "border border-dashed border-line text-ink/55 hover:border-violet"
            : "border border-line text-ink/75 hover:border-violet"
      }`}
    >
      {label}
    </Link>
  );
}

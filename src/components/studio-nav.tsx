"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/estudio", label: "Resumen" },
  { href: "/estudio/inbox", label: "Bandeja" },
  { href: "/estudio/clientes", label: "Clientes" },
  { href: "/estudio/imputaciones", label: "Imputaciones" },
  { href: "/estudio/configuracion", label: "Configuración" },
  { href: "/estudio/facturacion", label: "Facturación" },
  { href: "/estudio/veps", label: "VEPs" },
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
}: {
  href: string;
  label: string;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      className={`cursor-pointer rounded-full px-3 py-1.5 text-sm transition duration-150 ${
        current
          ? "bg-violet-deep text-white hover:bg-ink hover:shadow-md active:scale-[0.98]"
          : "border border-line text-ink/75 hover:border-violet hover:bg-paper active:scale-[0.98]"
      }`}
    >
      {label}
    </Link>
  );
}

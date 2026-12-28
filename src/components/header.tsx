"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { HeaderAuth } from "@/components/header-auth";
import { Logo } from "@/components/logo";
import { nav } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          {nav.map((item) => {
            const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm ${current ? "font-medium text-violet-deep" : "text-ink/75 hover:text-ink"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <HeaderAuth />
          <Link
            href="/convertir"
            className="hidden rounded-full bg-violet-deep px-4 py-2 text-sm font-medium text-white hover:bg-ink sm:inline-flex"
          >
            Probar con mi PDF
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-line md:hidden"
            aria-expanded={open}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-4 flex-col gap-1">
              <span className="h-px bg-ink" />
              <span className="h-px bg-ink" />
              <span className="h-px bg-ink" />
            </span>
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-line px-5 py-3 md:hidden">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-lg px-2 py-2 text-sm text-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/entrar"
                className="block rounded-lg px-2 py-2 text-sm text-ink"
                onClick={() => setOpen(false)}
              >
                Entrar
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

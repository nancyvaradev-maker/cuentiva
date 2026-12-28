import Link from "next/link";

import { Logo } from "@/components/logo";
import { nav, product } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/70">{product.tagline}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink/50">Sitio</p>
          <ul className="mt-3 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-ink/75 hover:text-violet-deep">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink/50">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/privacidad" className="text-ink/75 hover:text-violet-deep">
                Privacidad
              </Link>
            </li>
            <li>
              <Link href="/terminos" className="text-ink/75 hover:text-violet-deep">
                Términos
              </Link>
            </li>
            <li>
              <a href={`mailto:${product.email}`} className="text-ink/75 hover:text-violet-deep">
                {product.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-4 text-xs text-ink/50">
          © 2026 Cuentiva. Beta sin cobro. El conversor libre procesa el PDF y lo descarta.
        </p>
      </div>
    </footer>
  );
}

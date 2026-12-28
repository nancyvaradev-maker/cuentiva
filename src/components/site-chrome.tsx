"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const portal = pathname.startsWith("/c/");

  if (portal) {
    return (
      <>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-white">
          <p className="mx-auto flex max-w-3xl flex-wrap gap-4 px-5 py-4 text-sm text-ink/60">
            <a href="/privacidad" className="hover:text-violet-deep">
              Privacidad
            </a>
            <a href="/terminos" className="hover:text-violet-deep">
              Términos
            </a>
          </p>
        </footer>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

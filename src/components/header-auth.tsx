"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type MeResponse = {
  studio: { name: string; plan: string } | null;
};

export function HeaderAuth() {
  const pathname = usePathname();
  const [studio, setStudio] = useState<MeResponse["studio"]>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: MeResponse) => setStudio(data.studio))
      .catch(() => setStudio(null));
  }, [pathname]);

  if (!studio) {
    return (
      <Link href="/entrar" className="text-sm text-ink/75 hover:text-ink">
        Entrar
      </Link>
    );
  }

  return (
    <Link href="/estudio" className="text-sm font-medium text-violet-deep hover:text-ink">
      Estudio virtual
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";

import { product } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center" aria-label={product.name}>
      <Image
        src="/logo.png"
        alt={product.name}
        width={2172}
        height={724}
        className="h-9 w-auto"
        preload
      />
    </Link>
  );
}

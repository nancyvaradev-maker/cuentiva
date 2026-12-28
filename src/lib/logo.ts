import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";

import { LOGO_DIR, logoPath, type LogoExt, updateStudio } from "@/lib/store";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export async function saveStudioLogo(studioId: string, file: File, previous: LogoExt | null) {
  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false as const, error: "El logo puede pesar hasta 2 MB." };
  }

  const ext = detectLogoExt(file);
  if (!ext) return { ok: false as const, error: "El logo tiene que ser PNG, JPG o WEBP." };

  await mkdir(LOGO_DIR, { recursive: true });
  if (previous && previous !== ext) {
    await unlink(logoPath(studioId, previous)).catch(() => undefined);
  }
  await writeFile(logoPath(studioId, ext), Buffer.from(await file.arrayBuffer()));
  await updateStudio(studioId, { logoExt: ext });
  return { ok: true as const, ext };
}

export async function readStudioLogo(studioId: string, ext: LogoExt) {
  try {
    const bytes = await readFile(logoPath(studioId, ext));
    return { bytes, type: contentType(ext) };
  } catch {
    return null;
  }
}

function detectLogoExt(file: File): LogoExt | null {
  const name = file.name.toLowerCase();
  if (file.type === "image/png" || name.endsWith(".png")) return "png";
  if (file.type === "image/jpeg" || name.endsWith(".jpg") || name.endsWith(".jpeg")) return "jpg";
  if (file.type === "image/webp" || name.endsWith(".webp")) return "webp";
  return null;
}

function contentType(ext: LogoExt) {
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}

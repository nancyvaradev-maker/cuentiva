import { arcaEnvironment } from "@/lib/arca/env";
import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { pingWsfe } from "@/lib/arca/wsfe";

export async function GET() {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  try {
    const dummy = await pingWsfe(arcaEnvironment());
    return Response.json({ environment: arcaEnvironment(), dummy });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "No pude consultar ARCA." },
      { status: 502 },
    );
  }
}

import { getSessionStudio, googleEnabled } from "@/lib/session";
import { hasPortal } from "@/lib/store";

export async function GET() {
  const studio = await getSessionStudio();
  return Response.json({
    studio,
    googleEnabled: googleEnabled(),
    portal: studio ? hasPortal(studio.plan) : false,
  });
}

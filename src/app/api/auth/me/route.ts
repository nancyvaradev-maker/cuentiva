import { cookies } from "next/headers";

import { GUEST_COOKIE, parseGuestUsage, remainingGuestUsage } from "@/lib/guest-limit";
import { getSessionStudio, googleEnabled } from "@/lib/session";
import { hasPortal } from "@/lib/store";

export async function GET() {
  const studio = await getSessionStudio();
  const jar = await cookies();
  return Response.json({
    studio,
    googleEnabled: googleEnabled(),
    portal: studio ? hasPortal(studio.plan) : false,
    guest: studio ? null : remainingGuestUsage(parseGuestUsage(jar.get(GUEST_COOKIE)?.value)),
  });
}

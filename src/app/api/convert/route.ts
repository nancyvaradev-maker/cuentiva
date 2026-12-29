import { cookies } from "next/headers";

import { convertPdfFiles } from "@/lib/convert";
import {
  addGuestUsage,
  GUEST_COOKIE,
  GUEST_LIMIT_MESSAGE,
  guestCookie,
  guestWouldExceed,
  parseGuestUsage,
} from "@/lib/guest-limit";
import { getSessionStudio } from "@/lib/session";
import { rulesForUpload } from "@/lib/imputations";
import { consumeConversion, listImputations, remainingCredits } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((item): item is File => item instanceof File);
    const kind = form.get("kind") === "tarjeta" ? "tarjeta" : "cuenta";
    const studio = await getSessionStudio();
    const jar = await cookies();
    const guestUsage = parseGuestUsage(jar.get(GUEST_COOKIE)?.value);

    if (!studio && files.length > 0 && guestWouldExceed(guestUsage, kind, files.length)) {
      return Response.json(
        {
          ok: false,
          code: "login",
          error: GUEST_LIMIT_MESSAGE,
        },
        { status: 401 },
      );
    }

    if (studio) {
      const credits = await remainingCredits(studio);
      if (credits === 0) {
        return Response.json(
          {
            ok: false,
            code: "invalid",
            error: "Se terminaron las 5 conversiones del plan Conversor. Activá un plan para estudios para seguir.",
          },
          { status: 402 },
        );
      }
    }

    const imputations = studio ? rulesForUpload(await listImputations(studio.id), null) : [];
    const result = await convertPdfFiles(files, kind, { imputations });
    if (studio && result.ok) await consumeConversion(studio.id, files.length);
    if (!studio && result.ok) {
      const cookie = guestCookie(addGuestUsage(guestUsage, kind, files.length));
      jar.set(cookie.name, cookie.value, {
        httpOnly: cookie.httpOnly,
        sameSite: cookie.sameSite,
        path: cookie.path,
        maxAge: cookie.maxAge,
      });
    }
    return Response.json(result, { status: result.ok ? 200 : 400 });
  } catch {
    return Response.json(
      { ok: false, code: "invalid", error: "No pude leer el envío. Subí el PDF de nuevo." },
      { status: 400 },
    );
  }
}

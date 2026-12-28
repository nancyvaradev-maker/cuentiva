import { redirect } from "next/navigation";

import { StudioNav } from "@/components/studio-nav";
import { getSessionStudio } from "@/lib/session";

export const instant = false;

export default async function EstudioLayout({ children }: LayoutProps<"/estudio">) {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <div>
      <StudioNav studioName={studio.name} />
      {children}
    </div>
  );
}

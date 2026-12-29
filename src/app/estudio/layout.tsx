import { redirect } from "next/navigation";

import { HelpProvider } from "@/components/help-tip";
import { StudioNav } from "@/components/studio-nav";
import { getSessionStudio } from "@/lib/session";

export const instant = false;

export default async function EstudioLayout({ children }: LayoutProps<"/estudio">) {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");

  return (
    <HelpProvider enabled={studio.helpEnabled}>
      <StudioNav studioName={studio.name} />
      {children}
    </HelpProvider>
  );
}

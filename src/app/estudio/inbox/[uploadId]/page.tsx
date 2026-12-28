import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { UploadReview } from "@/components/upload-review";
import { getSessionStudio } from "@/lib/session";
import { getUpload } from "@/lib/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Archivo",
};

export default async function InboxUploadPage({ params }: { params: Promise<{ uploadId: string }> }) {
  const studio = await getSessionStudio();
  if (!studio) redirect("/entrar");
  const { uploadId } = await params;
  const upload = await getUpload(studio.id, uploadId);
  if (!upload) redirect("/estudio/inbox");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <UploadReview uploadId={upload.id} />
    </div>
  );
}

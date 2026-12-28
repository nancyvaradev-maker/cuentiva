import { convertOnePdf } from "@/lib/convert";
import { applyImputationsToStatements, rulesForUpload } from "@/lib/imputations";
import {
  addUpload,
  consumeConversion,
  listImputations,
  remainingCredits,
  type Studio,
  type UploadSource,
} from "@/lib/store";
import type { StatementKind } from "@/lib/types";

export type IntakeFileResult = {
  filename: string;
  ok: boolean;
  error: string | null;
  uploadId: string | null;
};

export type IntakeResult = {
  ok: boolean;
  partial: boolean;
  error: string | null;
  files: IntakeFileResult[];
};

export async function intakeStudioFiles(input: {
  studio: Studio;
  clientId: string | null;
  source: UploadSource;
  files: File[];
  kind: StatementKind;
}): Promise<IntakeResult> {
  const credits = await remainingCredits(input.studio);
  if (credits === 0) {
    return {
      ok: false,
      partial: false,
      error: "Se terminaron las 5 conversiones del plan Conversor. Activá un plan para estudios para seguir.",
      files: [],
    };
  }

  if (input.files.length === 0) {
    return { ok: false, partial: false, error: "Subí al menos un PDF del homebanking.", files: [] };
  }
  if (input.files.length > 5) {
    return { ok: false, partial: false, error: "Podés convertir hasta 5 PDF por vez.", files: [] };
  }

  const rules = rulesForUpload(await listImputations(input.studio.id), input.clientId);
  const files: IntakeFileResult[] = [];
  let converted = 0;

  for (const file of input.files) {
    const result = await convertOnePdf(file, input.kind);
    if (!result.ok) {
      const upload = await addUpload({
        clientId: input.clientId,
        studioId: input.studio.id,
        filename: file.name || "archivo.pdf",
        kind: input.kind,
        source: input.source,
        status: "error",
        error: result.error,
        statements: [],
      });
      files.push({ filename: file.name, ok: false, error: result.error, uploadId: upload.id });
      continue;
    }

    const statements = applyImputationsToStatements([result.statement], rules);
    const upload = await addUpload({
      clientId: input.clientId,
      studioId: input.studio.id,
      filename: file.name || "archivo.pdf",
      kind: input.kind,
      source: input.source,
      status: "ok",
      error: null,
      statements,
    });
    converted += 1;
    files.push({ filename: file.name, ok: true, error: null, uploadId: upload.id });
  }

  if (converted > 0) {
    await consumeConversion(input.studio.id, converted);
  }

  const failed = files.filter((file) => !file.ok).length;
  if (converted === 0) {
    return {
      ok: false,
      partial: false,
      error: files[0]?.error ?? "No pude convertir los archivos.",
      files,
    };
  }

  return {
    ok: failed === 0,
    partial: failed > 0,
    error: failed > 0 ? "Algunos archivos no se pudieron convertir." : null,
    files,
  };
}

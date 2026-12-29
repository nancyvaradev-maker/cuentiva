import { ARCA_LOCKED_MESSAGE } from "@/lib/arca/access";

export function ArcaLocked({ title }: { title: string }) {
  return (
    <div className="rounded-3xl border border-line bg-paper p-6 text-ink/45">
      <p className="text-lg font-medium text-ink/50">{title}</p>
      <p className="mt-2 text-sm">{ARCA_LOCKED_MESSAGE}</p>
    </div>
  );
}

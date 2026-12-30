"use client";

import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const HelpContext = createContext<{ enabled: boolean; setEnabled: (value: boolean) => void }>({
  enabled: true,
  setEnabled: () => {},
});

export function HelpProvider({ enabled: initial, children }: { enabled: boolean; children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(initial);
  return <HelpContext.Provider value={{ enabled, setEnabled }}>{children}</HelpContext.Provider>;
}

export function useHelp() {
  return useContext(HelpContext);
}

export function HelpTip({ text }: { text: string }) {
  const { enabled } = useHelp();
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);

  function place() {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const width = Math.min(256, window.innerWidth - 24);
    let next = 0;
    if (rect.left + width > window.innerWidth - 12) {
      next = window.innerWidth - 12 - width - rect.left;
    }
    if (rect.left + next < 12) {
      next = 12 - rect.left;
    }
    setOffset(next);
  }

  useLayoutEffect(() => {
    if (!enabled) return;
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [enabled]);

  useEffect(() => {
    if (!open) return;

    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        setOpen(false);
        rootRef.current?.querySelector("button")?.blur();
        return;
      }
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!enabled) return null;

  return (
    <span
      ref={rootRef}
      className="group relative inline-flex align-middle"
      onMouseEnter={place}
      onFocus={place}
    >
      <button
        type="button"
        className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border border-line bg-white text-[11px] font-semibold text-ink/55 transition duration-150 hover:border-violet hover:text-violet-deep hover:shadow-sm active:scale-[0.98] focus-visible:border-violet focus-visible:text-violet-deep focus-visible:outline-none"
        aria-label="Ayuda"
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => {
          place();
          setOpen((value) => !value);
        }}
      >
        ?
      </button>
      <span
        id={id}
        role="tooltip"
        style={{ left: offset }}
        className={`absolute top-full z-30 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-line bg-white px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-ink/80 shadow-sm ${
          open ? "block" : "hidden group-hover:block group-focus-within:block"
        }`}
      >
        {text}
      </span>
    </span>
  );
}

export function HeadingWithHelp({
  title,
  help,
  as = "h1",
  className = "",
}: {
  title: string;
  help: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  const Tag = as;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Tag className={as === "h1" ? "text-4xl font-semibold tracking-tight" : "text-xl font-semibold"}>{title}</Tag>
      <HelpTip text={help} />
    </div>
  );
}

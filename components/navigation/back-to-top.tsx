"use client";

import { ArrowUp } from "lucide-react";

/** Back to the top of the page; smooth unless she asks for reduced motion. Focus returns to the skip link's target. */
export function BackToTop({ label }: { label: string }) {
  const up = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return (
    <button type="button" onClick={up} className="group inline-flex min-h-11 items-center gap-2.5 text-small tracking-[0.14em] text-ivory/80 uppercase hover:text-ivory">
      {label}
      <span className="grid size-9 place-items-center rounded-full border border-ivory/35 transition-colors group-hover:border-ivory">
        <ArrowUp aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.5} />
      </span>
    </button>
  );
}

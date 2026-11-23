"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { findDesigns, type SearchHit } from "@/app/(frontend)/search/actions";
import { RidaDrawing, ridaModels, type RidaModel } from "@/components/drawings/rida-drawings";
import Link from "@/components/locale-link";
import { useI18n } from "@/components/providers/i18n-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { localePath } from "@/lib/i18n/config";

const isModel = (v: string): v is RidaModel => (ridaModels as readonly string[]).includes(v);

/**
 * Opens from the top of any page. Results come as she types; Enter goes to the
 * full search page, which also works without JavaScript.
 */
export function SearchPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { dict, locale } = useI18n();
  const t = dict.search;
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<{ q: string; results: SearchHit[] } | null>(null);
  const [, startTransition] = useTransition();
  const latest = useRef("");

  useEffect(() => {
    const q = query.trim();
    latest.current = q;
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const results = await findDesigns(q, locale);
        if (latest.current === q) setHits({ q, results });
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, locale]);

  const shown = hits && query.trim().length >= 2 && hits.q === query.trim() ? hits : null;
  const count = shown?.results.length ?? 0;
  const status = shown
    ? count === 0
      ? t.none.replace("{q}", shown.q)
      : (count === 1 ? t.resultsOne : t.results.replace("{count}", count.toLocaleString(locale))).replace("{q}", shown.q)
    : "";

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <SheetContent side="top" showCloseButton={false} className="max-h-[90dvh] gap-0 overflow-y-auto p-0">
        <SheetTitle className="sr-only">{t.title}</SheetTitle>
        <div className="mx-auto flex w-full max-w-[77.5rem] flex-col gap-8 px-4 py-6 md:px-12 md:pt-8 md:pb-12">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = query.trim();
              if (!q) return;
              onOpenChange(false);
              router.push(localePath(locale, `/search?q=${encodeURIComponent(q)}`));
            }}
            className="flex items-center gap-4 border-b border-foreground pb-2.5"
          >
            <Search aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.4} />
            <label htmlFor={inputId} className="sr-only">
              {t.label}
            </label>
            <input
              id={inputId}
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.placeholder}
              className="min-w-0 flex-1 bg-transparent font-heading text-h1 font-light outline-none placeholder:text-muted-foreground/70"
            />
            <SheetClose className="-me-2 inline-flex size-11 shrink-0 items-center justify-center hover:opacity-70">
              <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
              <span className="sr-only">{dict.common.close}</span>
            </SheetClose>
          </form>

          <p role="status" className={shown ? "text-small text-muted-foreground" : "sr-only"}>
            {status}
          </p>

          {shown && count > 0 && (
            <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {shown.results.map((r) => (
                <li key={r.slug}>
                  <Link href={`/collection/${r.slug}`} onClick={() => onOpenChange(false)} className="group flex flex-col gap-2.5">
                    <span className="relative block aspect-[4/5] overflow-hidden bg-linen">
                      {r.image ? (
                        <Image src={r.image.url} alt={r.image.alt} fill sizes="(min-width: 768px) 22vw, 45vw" className="object-cover" />
                      ) : isModel(r.drawing) ? (
                        <RidaDrawing model={r.drawing} label={r.name} className="absolute inset-0 m-auto h-4/5 text-foreground" />
                      ) : null}
                    </span>
                    <span className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
                      {[r.code, r.cut].filter(Boolean).join(" · ")}
                    </span>
                    <span className="-mt-1.5 font-heading text-h3 font-medium group-hover:underline">{r.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {shown && count === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-5 border border-dashed border-line-strong p-6 md:p-8">
              <div className="flex flex-col gap-1.5">
                <p className="font-heading text-h2">{status}</p>
                <p className="text-muted-foreground">{t.noneBody}</p>
              </div>
              <Link
                href="/collection"
                onClick={() => onOpenChange(false)}
                className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-small text-primary-foreground"
              >
                {t.browse}
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

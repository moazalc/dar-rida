"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FilterForm } from "@/components/collection/filter-form";
import { useI18n } from "@/components/providers/i18n-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Facet, Selected, Sort } from "@/lib/collection-filter";

/** On a phone the side column becomes a panel behind one button. */
export function FilterSheet({ facets, selected, sort }: { facets: Facet[]; selected: Selected; sort: Sort }) {
  const { dict, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const count = Object.values(selected).reduce((n, v) => n + (v?.length ?? 0), 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-4 text-small lg:hidden">
        <SlidersHorizontal aria-hidden="true" className="size-4" strokeWidth={1.5} />
        {dict.collection.filters.open}
        {count > 0 && <span className="rounded-full bg-primary px-1.5 text-caption text-primary-foreground">{count}</span>}
      </SheetTrigger>
      <SheetContent
        side={dir === "rtl" ? "right" : "left"}
        showCloseButton={false}
        className="gap-0 overflow-y-auto p-5 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm"
      >
        <div className="mb-2 flex justify-end">
          <SheetTitle className="sr-only">{dict.collection.filters.open}</SheetTitle>
          <SheetClose className="-me-2 inline-flex size-11 items-center justify-center">
            <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
            <span className="sr-only">{dict.common.close}</span>
          </SheetClose>
        </div>
        <FilterForm facets={facets} selected={selected} sort={sort} idPrefix="sheet" onApplied={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

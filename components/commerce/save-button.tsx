"use client";

import { Heart } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useSaved } from "@/components/providers/saved-provider";
import { cn } from "@/lib/utils";

/** The heart on cards and the product page. A toggle button: pressed when saved. */
export function SaveButton({ designId, name, className }: { designId: number; name: string; className?: string }) {
  const { dict } = useI18n();
  const { ids, toggle } = useSaved();
  const saved = ids.includes(designId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => toggle(designId)}
      className={cn("inline-flex size-11 items-center justify-center rounded-full transition-colors", className)}
    >
      <Heart aria-hidden="true" className={cn("size-5", saved && "fill-current")} strokeWidth={1.5} />
      <span className="sr-only">{dict.saved.save.replace("{name}", name)}</span>
    </button>
  );
}

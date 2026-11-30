import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A country's flag, from the SVGs in /public/flags (country-flag-icons, MIT).
 * Drawn as an image rather than an emoji, since Windows shows flag emojis as
 * two letters. Decorative: the country's name is always written beside it.
 */
export function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <Image
      src={`/flags/${code.toUpperCase()}.svg`}
      alt=""
      width={18}
      height={12}
      unoptimized
      draggable={false}
      className={cn("h-3 w-[1.125rem] shrink-0 rounded-[2px] object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.18)]", className)}
    />
  );
}

import Image from "next/image";
import Link from "@/components/locale-link";
import { DesignTile } from "@/components/collection/design-tile";
import { SaveButton } from "@/components/commerce/save-button";
import type { ShopDesign } from "@/lib/designs";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatLocalMoney, formatMoney } from "@/lib/markets";

const SIZES = "(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 50vw";

/** One design in the collection grid: photo (second photo on hover) or drawing, name, price. */
export function ProductCard({ design, dict }: { design: ShopDesign; dict: Dictionary }) {
  const t = dict.collection;
  const [first, second] = design.images;

  return (
    <div className="relative">
    <Link href={`/collection/${design.slug}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {first ? (
          <>
            <Image
              src={first.url}
              alt={first.alt}
              fill
              sizes={SIZES}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            {second && (
              <Image
                src={second.url}
                alt=""
                fill
                sizes={SIZES}
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <DesignTile
            drawing={design.drawing}
            label={design.name}
            id={`card-leaves-${design.id}`}
            className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        )}
        <span className="absolute start-3 bottom-3 bg-background/95 px-2.5 py-1.5 text-[0.65rem] tracking-[0.2em] uppercase md:start-4 md:bottom-4">
          {t.madeToOrder}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-caption tracking-[0.16em] text-muted-foreground uppercase">
          <bdi dir="ltr">{design.code}</bdi>
          {design.cut && <> · {design.cut}</>}
        </p>
        <h2 className="font-heading text-h3 font-medium md:text-[1.75rem] md:leading-tight">{design.name}</h2>
        {design.tagline && <p className="text-small text-muted-foreground">{design.tagline}</p>}
        <p className="pt-1">
          {design.price === null ? (
            <span className="text-muted-foreground">{dict.market.notHere}</span>
          ) : (
            <>
              <bdi>{design.localPrice ? formatLocalMoney(design.localPrice.minor, design.localPrice.code) : formatMoney(design.price, design.currency)}</bdi>
              <span className="text-small text-muted-foreground"> · {t.allIncluded}</span>
            </>
          )}
        </p>
      </div>
    </Link>
      <SaveButton designId={design.id} name={design.name} className="absolute end-2 top-2 bg-background/90 text-foreground hover:bg-background md:end-3 md:top-3" />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The atelier film behind the hero: muted, looping, no controls. A landscape
 * cut for wide screens and a portrait cut for phones; the matching still sits
 * underneath and stays on its own for visitors who ask for reduced motion.
 *
 * Kept hard to take: no controls, no download/picture-in-picture/cast menu, no
 * right-click or drag, and the files under /film refuse to open on their own
 * (proxy.ts). Anything a browser plays can still be screen-recorded, so this
 * only stops the easy ways.
 */
export function HeroVideo({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.play().catch(() => {});
  }, []);

  const block = (e: { preventDefault: () => void }) => e.preventDefault();

  return (
    <div className={className} onContextMenu={block} onDragStart={block} aria-hidden="true">
      <picture>
        <source media="(min-aspect-ratio: 4/5)" srcSet="/media/atelier-wide.jpg" />
        <img src="/media/atelier-tall.jpg" alt="" draggable={false} className="absolute inset-0 size-full object-cover select-none" />
      </picture>
      <video
        ref={ref}
        className={`pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-700 select-none ${shown ? "opacity-100" : "opacity-0"}`}
        muted
        loop
        playsInline
        preload="none"
        controls={false}
        controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
        onPlaying={() => setShown(true)}
      >
        {/* The full film at 4K for large screens whose browser plays AV1; 1080p for the rest; a portrait cut for phones. */}
        <source src="/film/atelier-full-4k.mp4" type='video/mp4; codecs="av01.0.13M.08"' media="(min-aspect-ratio: 4/5) and (min-width: 1280px)" />
        <source src="/film/atelier-full-1080.mp4" type="video/mp4" media="(min-aspect-ratio: 4/5)" />
        <source src="/film/atelier-full-phone.mp4" type="video/mp4" />
      </video>
      {/* A clear layer over the film, so a long-press or right-click lands on nothing. */}
      <div className="absolute inset-0" />
    </div>
  );
}

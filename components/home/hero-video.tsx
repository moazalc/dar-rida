"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Muted, looping background film with a pause button (it moves for more than
 * five seconds, so she must be able to stop it). The poster shows until the
 * first frame is ready, and the film starts paused for visitors who ask for
 * reduced motion.
 */
export function HeroVideo({
  src,
  poster,
  className,
  labels,
  controlClassName,
}: {
  src: string;
  poster: string;
  className?: string;
  labels: { pause: string; play: string };
  controlClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
    else void video.play().catch(() => {});
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  };

  return (
    <>
      <video
        ref={ref}
        className={className}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        className={controlClassName}
      >
        {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4 rtl:-scale-x-100" />}
        <span className="sr-only">{playing ? labels.pause : labels.play}</span>
      </button>
    </>
  );
}

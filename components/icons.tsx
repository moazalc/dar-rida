import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** The WhatsApp mark, drawn in one colour so it sits with the other line icons. */
export function WhatsAppIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...props}>
      <path d="M3.6 20.4l1.2-4.1a8.6 8.6 0 1 1 3.1 3z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path
        d="M9.1 7.9c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.3l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5a6.4 6.4 0 0 0 2.7 2.6c.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.7.8c.2.1.3.3.3.5v.5c0 .3-.1.6-.6.9-.6.3-1.7.5-3.1-.1a8.4 8.4 0 0 1-3.8-3.8c-.6-1.4-.4-2.5-.1-3z"
        fill="currentColor"
      />
    </svg>
  );
}

/** A threaded needle: the fitting and made-to-measure mark. */
export function NeedleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" {...props}>
      <path d="M4 20L18.5 5.5" />
      <ellipse cx="19.3" cy="4.7" rx="1.6" ry="0.7" transform="rotate(-45 19.3 4.7)" />
      <path d="M19.8 5.4c1.6 2.2.4 4.8-2 5.4-2.6.6-4.6 2.6-4.3 5.2" />
    </svg>
  );
}

/** A tape measure ruler: "made to measure in Dubai". */
export function RulerIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M3 17L17 3l4 4L7 21z" />
      <path d="M7 13l2 2M10 10l2 2M13 7l2 2" />
    </svg>
  );
}

/** A parcel: "everything included" / delivery. */
export function ParcelIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M3 8l9-5 9 5v8l-9 5-9-5z" />
      <path d="M3 8l9 5 9-5M12 13v8" />
    </svg>
  );
}

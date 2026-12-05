import { cn } from "@/lib/utils";

// The ApprenticeTrack mark: a path climbing steps to a destination dot.
// Static copies live in src/app/icon.svg, public/logo.svg and src/lib/og.tsx; keep them in step.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-6 shrink-0", className)}>
      <rect width="64" height="64" rx="15" className="fill-primary" />
      <path
        d="M14 50H24V40H34V30H44V24"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="15.5" r="5.5" className="fill-success" />
    </svg>
  );
}

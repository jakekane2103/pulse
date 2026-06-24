import Link from "next/link";
import { cn } from "@/lib/utils";

/** Pulse wordmark with a small animated "pulse" glyph. */
export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string | null;
}) {
  const inner = (
    <span className={cn("flex items-center gap-2 font-semibold", className)}>
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-gradient opacity-40" />
        <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-brand-gradient" />
      </span>
      <span className="text-lg tracking-tight">Pulse</span>
    </span>
  );

  if (href === null) return inner;
  return (
    <Link href={href} className="transition-opacity hover:opacity-80">
      {inner}
    </Link>
  );
}

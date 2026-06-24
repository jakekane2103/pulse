import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Links to the Steam OpenID flow (server route handles the redirect). */
export function ConnectSteamButton({
  label = "Connect Steam",
  size = "default",
}: {
  label?: string;
  size?: "default" | "sm" | "lg";
}) {
  return (
    <Button
      size={size}
      nativeButton={false}
      className="bg-[#1b2838] text-white hover:bg-[#2a475e]"
      render={<Link href="/api/auth/steam" />}
    >
      <SteamGlyph />
      {label}
    </Button>
  );
}

function SteamGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M11.98 0C5.66 0 .48 4.88.02 11.08l6.44 2.66a3.4 3.4 0 0 1 1.92-.59l2.86-4.15v-.06a4.54 4.54 0 1 1 4.54 4.54h-.1l-4.08 2.92a3.4 3.4 0 0 1-6.78.27L.46 14.79A12 12 0 1 0 11.98 0zM7.54 18.21l-1.47-.61a2.57 2.57 0 0 0 4.74-.4 2.57 2.57 0 0 0-2.38-3.54 2.55 2.55 0 0 0-.94.18l1.52.63a1.89 1.89 0 1 1-1.46 3.49l.01-.01zm10.46-9.7a3.03 3.03 0 1 0-6.05.01 3.03 3.03 0 0 0 6.05-.01zm-5.29 0a2.27 2.27 0 1 1 4.54 0 2.27 2.27 0 0 1-4.54 0z" />
    </svg>
  );
}

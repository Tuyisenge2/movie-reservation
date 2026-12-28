"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Movie } from "@/types";

const FALLBACK_HUES = [18, 32, 350, 205, 160, 265];

/** Shows the poster, or a designed stand-in when it is missing or its host refuses to serve it. */
export function Poster({ movie, className }: { movie: Movie; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = movie.posterUrl;

  if (url && url !== failedUrl) {
    // Admins can enter any host, so next/image's host allow-list cannot be used here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" loading="lazy" onError={() => setFailedUrl(url)} className={cn("size-full object-cover", className)} />;
  }

  const hue = FALLBACK_HUES[movie.id % FALLBACK_HUES.length];
  return (
    <div
      aria-hidden
      className={cn("relative size-full overflow-hidden", className)}
      style={{ background: `radial-gradient(90% 60% at 75% 15%, hsl(${hue} 65% 45%), hsl(${hue} 55% 14%) 75%)` }}
    >
      <span className="absolute -right-[18%] top-[6%] aspect-square w-[85%] rounded-full border-[1.4rem] border-black/20" />
      <span className="absolute right-[8%] top-[22%] aspect-square w-[33%] rounded-full border-[0.8rem] border-black/20" />
    </div>
  );
}

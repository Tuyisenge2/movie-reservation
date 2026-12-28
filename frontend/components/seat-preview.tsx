"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Eye } from "lucide-react";
import { SceneSlot } from "@/components/three/scene-slot";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/lib/use-media-query";
import { seatRows } from "@/lib/seat-layout";
import type { MovieSeat } from "@/types";

const AuditoriumScene = dynamic(() => import("@/components/three/auditorium-scene"), { ssr: false });

function middleSeat(seats: MovieSeat[]) {
  const rows = seatRows(seats);
  const row = rows[Math.floor(rows.length / 2)];
  return row?.seats[Math.floor(row.seats.length / 2)];
}

/** Shows the screen from the seat chosen last. Phones load it only on request. */
export function SeatPreview({ seats, selected }: { seats: MovieSeat[]; selected: number[] }) {
  const desktop = useMediaQuery("(min-width: 1024px)");
  const [requested, setRequested] = useState(false);
  const chosen = seats.find((item) => item.seat.id === selected.at(-1));
  const viewFrom = chosen ?? middleSeat(seats);

  if (!viewFrom) return null;
  if (!desktop && !requested) {
    return <Button variant="outline" className="w-full" onClick={() => setRequested(true)}><Eye className="size-4" />Preview the view</Button>;
  }

  return (
    <figure>
      <SceneSlot
        className="aspect-video overflow-hidden rounded-xl bg-background"
        fallback={<div className="size-full bg-[radial-gradient(50%_60%_at_50%_35%,var(--warm),transparent)] opacity-40" />}
      >
        {(scene) => <AuditoriumScene {...scene} seats={seats} selected={selected} viewFrom={viewFrom.seat.id} />}
      </SceneSlot>
      <figcaption className="mt-2 text-xs text-ink/70">
        {chosen ? `Approximate view from ${chosen.seat.seatNumber}` : "Approximate view from the middle. Choose a seat to see its view."}
      </figcaption>
    </figure>
  );
}

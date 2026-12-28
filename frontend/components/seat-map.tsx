"use client";

import { seatColumns, seatRows } from "@/lib/seat-layout";
import { cn } from "@/lib/utils";
import type { MovieSeat } from "@/types";

const SEAT_SHAPE = "rounded-b-md rounded-t-xl";

export function SeatMap({ seats, selected, onToggle }: { seats: MovieSeat[]; selected: number[]; onToggle: (seat: MovieSeat) => void }) {
  const rows = seatRows(seats);
  const columns = seatColumns(rows);

  return (
    <div className="panel overflow-x-auto px-3 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-3xl" style={{ minWidth: `${columns * 1.75 + 1.5}rem` }}>
        <div className="mb-10 [perspective:500px]" aria-hidden>
          <div className="mx-auto h-14 w-[86%] origin-bottom rounded-sm bg-gradient-to-b from-white to-warm [transform:rotateX(-38deg)] sm:h-20" />
          <div className="mx-auto h-12 w-[92%] bg-[radial-gradient(60%_100%_at_50%_0,var(--warm),transparent)] opacity-25" />
          <p className="-mt-6 text-center text-xs text-ink/70">Screen</p>
        </div>
        <div role="group" aria-label="Auditorium seat map. Select available seats; held and booked seats cannot be selected." className="space-y-1.5 sm:space-y-2.5">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[1rem_1fr] items-center gap-2 sm:grid-cols-[2rem_1fr]">
              <span className="font-mono text-xs text-ink/70">{row.label}</span>
              <div className="grid gap-1 sm:gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {row.seats.map((item) => {
                  const active = selected.includes(item.seat.id);
                  const available = item.status === "AVAILABLE";
                  const held = item.status === "HELD";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!available}
                      onClick={() => onToggle(item)}
                      aria-pressed={active}
                      aria-label={`Seat ${item.seat.seatNumber}, ${active ? "selected" : item.status.toLowerCase()}, ${item.seat.seatType.name}, $${item.seat.seatType.price.toFixed(2)}`}
                      className={cn(
                        "aspect-square border font-mono text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        SEAT_SHAPE,
                        active ? "-translate-y-0.5 border-accent bg-accent text-accent-ink shadow-[0_8px_24px_-6px_var(--accent)]"
                          : available ? "border-ink/55 bg-ink/5 hover:border-ink hover:bg-ink hover:text-surface"
                          : held ? "hatch cursor-not-allowed border-ink/30 text-ink/45"
                          : "cursor-not-allowed border-transparent bg-ink/8 text-ink/45",
                      )}
                    >
                      {held ? <span className="rounded bg-surface px-1 text-ink/80">H</span> : available ? item.seat.seatNumber.replace(/^\D+/, "") : "×"}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-ink/12 pt-5 text-xs text-ink/80">
          <li className="flex items-center gap-2"><i className={cn("size-4 border border-ink/55 bg-ink/5", SEAT_SHAPE)} />Available</li>
          <li className="flex items-center gap-2"><i className={cn("size-4 bg-accent", SEAT_SHAPE)} />Selected</li>
          <li className="flex items-center gap-2"><i className={cn("hatch size-4 border border-ink/30 text-ink/45", SEAT_SHAPE)} />Held (H)</li>
          <li className="flex items-center gap-2"><i className={cn("grid size-4 place-items-center bg-ink/8 text-[10px] not-italic", SEAT_SHAPE)}>×</i>Booked</li>
        </ul>
      </div>
    </div>
  );
}

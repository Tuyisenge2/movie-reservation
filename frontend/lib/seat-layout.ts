export interface SeatRow<T> { label: string; seats: T[] }

/** Groups seats such as A1…E10 into ordered rows. The 2D map and the 3D room both use this. */
export function seatRows<T extends { seat: { seatNumber: string } }>(seats: T[]): SeatRow<T>[] {
  const sorted = [...seats].sort((a, b) => a.seat.seatNumber.localeCompare(b.seat.seatNumber, undefined, { numeric: true }));
  const groups = Map.groupBy(sorted, (item) => item.seat.seatNumber.replace(/\d+$/, "") || "ROW");
  return Array.from(groups, ([label, items]) => ({ label, seats: items }));
}

export function seatColumns(rows: SeatRow<unknown>[]) {
  return Math.max(1, ...rows.map((row) => row.seats.length));
}

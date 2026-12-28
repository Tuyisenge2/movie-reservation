const cinemaTimeZone = "Africa/Kigali";
/** Kigali has no daylight saving time, so its offset never changes. */
const cinemaOffset = "+02:00";

/** The API sends cinema wall-clock times without a zone; read them as Kigali time wherever the viewer is. */
export function parseCinemaDate(value: string) {
  return new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}${cinemaOffset}`);
}

function format(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, { timeZone: cinemaTimeZone, ...options }).format(parseCinemaDate(value));
}

export const formatCinemaDateTime = (value: string) =>
  format(value, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export const formatCinemaDay = (value: string) =>
  format(value, { weekday: "long", month: "long", day: "numeric" });

export const formatCinemaTime = (value: string) =>
  format(value, { hour: "numeric", minute: "2-digit" });

export const cinemaTimeZoneLabel = "Kigali time";

const cinemaTimeZone = "Africa/Kigali";

export function formatCinemaDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: cinemaTimeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export const cinemaTimeZoneLabel = "Kigali time";

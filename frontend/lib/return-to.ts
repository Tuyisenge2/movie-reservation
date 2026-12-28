/** Only follow a returnTo value that stays on this site; anything else could send people to a phishing page. */
export function safeReturnTo(value: string | null, fallback = "/movies") {
  if (!value) return fallback;
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    return url.origin === base && value.startsWith("/") ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}

import type { BookingAccess } from "@/lib/api";

const storageKey = (bookingId: number) => `frame.guest-booking-access.${bookingId}`;

export function saveGuestBookingAccess(bookingId: number, token: string) {
  sessionStorage.setItem(storageKey(bookingId), token);
}

export function bookingAccess(bookingId: number, authToken?: string): BookingAccess {
  if (typeof window === "undefined") {
    return authToken ? { authToken } : {};
  }

  const guestAccessToken = sessionStorage.getItem(storageKey(bookingId));

  if (guestAccessToken) {
    return { guestAccessToken };
  }

  return authToken ? { authToken } : {};
}

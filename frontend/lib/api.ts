import { apiFetch, authHeaders } from "@/lib/api-client";
import type {
  AdminShowtimeOverview,
  AuthResponse,
  BookingEntity,
  BookingResponse,
  Movie,
  MovieSeat,
  PaymentStatus,
  Showtime,
} from "@/types";

export interface BookingAccess {
  authToken?: string;
  guestAccessToken?: string;
}

function bookingAccessHeaders(access: BookingAccess, contentType = false): HeadersInit {
  return {
    ...(contentType ? { "Content-Type": "application/json" } : {}),
    ...(access.authToken ? { Authorization: `Bearer ${access.authToken}` } : {}),
    ...(access.guestAccessToken
      ? { "X-Booking-Access-Token": access.guestAccessToken }
      : {}),
  };
}

export const api = {
  login: (username: string, password: string) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  register: (payload: { username: string; email: string; password: string; fullName: string }) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  movies: () => apiFetch<Movie[]>("/api/movies"),
  movie: (id: number) => apiFetch<Movie>(`/api/movies/${id}`),
  createMovie: (token: string, movie: Partial<Movie>) =>
    apiFetch<Movie>("/api/movies", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(movie),
    }),
  updateMovie: (token: string, id: number, movie: Partial<Movie>) =>
    apiFetch<Movie>(`/api/movies/${id}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(movie),
    }),
  deleteMovie: (token: string, id: number) =>
    apiFetch<void>(`/api/movies/${id}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
  showtimesForMovie: (movieId: number) => apiFetch<Showtime[]>(`/api/showtimes/movie/${movieId}`),
  showtimes: () => apiFetch<Showtime[]>("/api/showtimes"),
  showtime: (id: number) => apiFetch<Showtime>(`/api/showtimes/${id}`),
  createShowtime: (token: string, showtime: Partial<Showtime>) =>
    apiFetch<Showtime>("/api/showtimes", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(showtime),
    }),
  updateShowtime: (token: string, id: number, showtime: Partial<Showtime>) =>
    apiFetch<Showtime>(`/api/showtimes/${id}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(showtime),
    }),
  deleteShowtime: (token: string, id: number) =>
    apiFetch<void>(`/api/showtimes/${id}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
  adminShowtimeOverview: (token: string, showtimeId: number) =>
    apiFetch<AdminShowtimeOverview>(`/api/admin/showtimes/${showtimeId}/overview`, {
      headers: authHeaders(token),
    }),
  seats: (showtimeId: number) => apiFetch<MovieSeat[]>(`/api/movie-seats/showtime/${showtimeId}`),
  reserve: (
    authToken: string | undefined,
    showtimeId: number,
    seatIds: number[],
    guest?: { fullName: string; email: string },
  ) =>
    apiFetch<BookingResponse>("/api/bookings/reserve", {
      method: "POST",
      headers: bookingAccessHeaders({ authToken }, true),
      body: JSON.stringify({
        showtimeId,
        seatIds,
        guestFullName: guest?.fullName,
        guestEmail: guest?.email,
      }),
    }),
  createCheckoutSession: (access: BookingAccess, bookingId: number) =>
    apiFetch<{ paymentAttemptId: number; checkoutUrl: string; status: string }>("/api/payments/checkout-sessions", {
      method: "POST",
      headers: bookingAccessHeaders(access, true),
      body: JSON.stringify({ bookingId }),
    }),
  cancelCheckoutSession: (access: BookingAccess, paymentAttemptId: number) =>
    apiFetch<{ status: Exclude<PaymentStatus["paymentAttemptStatus"], null> }>(`/api/payments/checkout-sessions/${paymentAttemptId}/cancel`, {
      method: "POST",
      headers: bookingAccessHeaders(access),
    }),
  paymentStatus: (access: BookingAccess, bookingId: number) =>
    apiFetch<PaymentStatus>(`/api/payments/bookings/${bookingId}/status`, {
      headers: bookingAccessHeaders(access),
    }),
  cancel: (token: string, bookingId: number) =>
    apiFetch<BookingResponse>(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: authHeaders(token),
    }),
  bookingsForUser: (token: string, userId: number) =>
    apiFetch<BookingEntity[]>(`/api/bookings/user/${userId}`, {
      headers: authHeaders(token),
    }),
  bookingDetails: (bookingId: number, access: BookingAccess) =>
    apiFetch<BookingResponse>(`/api/bookings/${bookingId}/details`, {
      headers: bookingAccessHeaders(access),
    }),
};

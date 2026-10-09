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
  reserve: (token: string, showtimeId: number, seatIds: number[]) =>
    apiFetch<BookingResponse>("/api/bookings/reserve", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ showtimeId, seatIds }),
    }),
  createCheckoutSession: (token: string, bookingId: number) =>
    apiFetch<{ paymentAttemptId: number; checkoutUrl: string; status: string }>("/api/payments/checkout-sessions", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ bookingId }),
    }),
  cancelCheckoutSession: (token: string, paymentAttemptId: number) =>
    apiFetch<{ status: Exclude<PaymentStatus["paymentAttemptStatus"], null> }>(`/api/payments/checkout-sessions/${paymentAttemptId}/cancel`, {
      method: "POST",
      headers: authHeaders(token),
    }),
  paymentStatus: (token: string, bookingId: number) =>
    apiFetch<PaymentStatus>(`/api/payments/bookings/${bookingId}/status`, {
      headers: authHeaders(token),
    }),
  cancel: (token: string, bookingId: number) =>
    apiFetch<BookingResponse>(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: authHeaders(token),
    }),
  bookingsForUser: (userId: number) => apiFetch<BookingEntity[]>(`/api/bookings/user/${userId}`),
  bookingDetails: (bookingId: number) => apiFetch<BookingResponse>(`/api/bookings/${bookingId}/details`),
};

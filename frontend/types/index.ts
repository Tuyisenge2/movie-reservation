export type Role = "USER" | "ADMIN";

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  user: UserSummary;
}

export interface Movie {
  id: number;
  title: string;
  description?: string;
  genre?: string;
  durationMinutes?: number;
  rating?: number;
  posterUrl?: string;
}

export interface Showtime {
  id: number;
  movie: Movie;
  startTime: string;
  endTime: string;
}

export type SeatStatus = "AVAILABLE" | "HELD" | "BOOKED";

export interface SeatType {
  id: number;
  name: string;
  price: number;
}

export interface Seat {
  id: number;
  seatNumber: string;
  seatType: SeatType;
}

export interface MovieSeat {
  id: number;
  seat: Seat;
  showtime: Showtime;
  status: SeatStatus;
}

export interface ReservedSeat {
  seatId: number;
  seatNumber: string;
  seatType: string;
  price: number;
  status: string;
}

export interface BookingResponse {
  bookingId: number;
  userId: number | null;
  username: string | null;
  showtimeId: number;
  movieTitle: string;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  reservedSeats: ReservedSeat[];
  createdAt: string;
  guestAccessToken?: string;
}

export interface BookingEntity {
  id: number;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  createdAt: string;
}

export interface PaymentStatus {
  bookingId: number;
  bookingStatus: "PENDING" | "CONFIRMED" | "CANCELLED";
  paymentAttemptStatus: "CREATING" | "OPEN" | "PAID" | "CANCELLED" | "FAILED" | "EXPIRED" | null;
}

export interface AdminSeat {
  id: number;
  seatNumber: string;
  seatType: string;
  price: number;
  status: SeatStatus;
}

export interface AdminBooking {
  bookingId: number;
  username: string;
  fullName?: string;
  totalPrice: number;
  status: string;
  seats: ReservedSeat[];
  createdAt: string;
}

export interface AdminShowtimeOverview {
  showtimeId: number;
  movieTitle: string;
  startTime: string;
  endTime: string;
  totalSeats: number;
  availableSeats: number;
  heldSeats: number;
  bookedSeats: number;
  seats: AdminSeat[];
  bookings: AdminBooking[];
}

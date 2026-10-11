package com.example.moviereservation.service;

import com.example.moviereservation.dto.AdminBookingResponse;
import com.example.moviereservation.dto.AdminSeatResponse;
import com.example.moviereservation.dto.AdminShowtimeOverviewResponse;
import com.example.moviereservation.dto.ReservedSeatResponse;
import com.example.moviereservation.model.MovieSeat;
import com.example.moviereservation.model.Reservation;
import com.example.moviereservation.model.SeatStatus;
import com.example.moviereservation.model.Showtime;
import com.example.moviereservation.repository.MovieSeatRepository;
import com.example.moviereservation.repository.ReservationRepository;
import com.example.moviereservation.repository.ShowtimeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {
    private final ShowtimeRepository showtimeRepository;
    private final MovieSeatRepository movieSeatRepository;
    private final ReservationRepository reservationRepository;

    public AdminService(
            ShowtimeRepository showtimeRepository,
            MovieSeatRepository movieSeatRepository,
            ReservationRepository reservationRepository) {
        this.showtimeRepository = showtimeRepository;
        this.movieSeatRepository = movieSeatRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public AdminShowtimeOverviewResponse getShowtimeOverview(Long showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new IllegalArgumentException("Showtime not found with ID: " + showtimeId));

        List<MovieSeat> movieSeats = movieSeatRepository.findByShowtimeId(showtimeId);
        List<AdminSeatResponse> seats = movieSeats.stream()
                .sorted(Comparator.comparing(movieSeat -> movieSeat.getSeat().getSeatNumber(),
                        String.CASE_INSENSITIVE_ORDER))
                .map(this::toSeatResponse)
                .toList();

        Map<Long, List<Reservation>> reservationsByBooking = new LinkedHashMap<>();
        for (Reservation reservation : reservationRepository.findByMovieSeatShowtimeId(showtimeId)) {
            reservationsByBooking
                    .computeIfAbsent(reservation.getBooking().getId(), ignored -> new ArrayList<>())
                    .add(reservation);
        }

        List<AdminBookingResponse> bookings = reservationsByBooking.values().stream()
                .map(this::toBookingResponse)
                .toList();

        return new AdminShowtimeOverviewResponse(
                showtime.getId(),
                showtime.getMovie().getTitle(),
                showtime.getStartTime(),
                showtime.getEndTime(),
                movieSeats.size(),
                count(movieSeats, SeatStatus.AVAILABLE),
                count(movieSeats, SeatStatus.HELD),
                count(movieSeats, SeatStatus.BOOKED),
                seats,
                bookings);
    }

    private int count(List<MovieSeat> seats, SeatStatus status) {
        return (int) seats.stream()
                .filter(seat -> seat.getStatus() == status)
                .count();
    }

    private AdminSeatResponse toSeatResponse(MovieSeat movieSeat) {
        String seatType = movieSeat.getSeat().getSeatType() == null
                ? "Standard"
                : movieSeat.getSeat().getSeatType().getName();
        Double price = movieSeat.getSeat().getSeatType() == null
                ? 0.0
                : movieSeat.getSeat().getSeatType().getPrice();

        return new AdminSeatResponse(
                movieSeat.getId(),
                movieSeat.getSeat().getSeatNumber(),
                seatType,
                price,
                movieSeat.getStatus());
    }

    private AdminBookingResponse toBookingResponse(List<Reservation> reservations) {
        Reservation first = reservations.get(0);
        var booking = first.getBooking();
        var user = booking.getUser();

        List<ReservedSeatResponse> seats = reservations.stream()
                .map(reservation -> {
                    var seat = reservation.getMovieSeat().getSeat();
                    String seatType = seat.getSeatType() == null
                            ? "Standard"
                            : seat.getSeatType().getName();
                    return new ReservedSeatResponse(
                            seat.getId(),
                            seat.getSeatNumber(),
                            seatType,
                            reservation.getPrice(),
                            reservation.getStatus().name());
                })
                .toList();

        return new AdminBookingResponse(
                booking.getId(),
                user == null ? "Guest" : user.getUsername(),
                user == null ? booking.getGuestFullName() + " — " + booking.getGuestEmail() : user.getFullName(),
                booking.getTotalPrice(),
                booking.getStatus().name(),
                seats,
                booking.getCreatedAt());
    }
}

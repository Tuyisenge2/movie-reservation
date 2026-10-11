package com.example.moviereservation.service;

import com.example.moviereservation.dto.BookingResponse;
import com.example.moviereservation.dto.CreateBookingRequest;
import com.example.moviereservation.dto.ReservedSeatResponse;
import com.example.moviereservation.exception.SeatAlreadyBookedException;
import com.example.moviereservation.model.*;
import com.example.moviereservation.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import static java.util.stream.Collectors.toMap;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ReservationRepository reservationRepository;
    private final MovieSeatRepository movieSeatRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;
    private final BookingAccessService bookingAccessService;

    public BookingService(BookingRepository bookingRepository,
                          ReservationRepository reservationRepository,
                          MovieSeatRepository movieSeatRepository,
                          ShowtimeRepository showtimeRepository,
                          SeatRepository seatRepository,
                          BookingAccessService bookingAccessService) {
        this.bookingRepository = bookingRepository;
        this.reservationRepository = reservationRepository;
        this.movieSeatRepository = movieSeatRepository;
        this.showtimeRepository = showtimeRepository;
        this.seatRepository = seatRepository;
        this.bookingAccessService = bookingAccessService;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }


    // i need to check n +1 uerries in this  service , it seems we are addign couple of them 
    @Transactional
    public BookingResponse createPendingBooking(User user, CreateBookingRequest request) {
        if (request.getShowtimeId() == null) {
            throw new IllegalArgumentException("Showtime ID is required");
        }
        if (request.getSeatIds() == null || request.getSeatIds().isEmpty()) {
            throw new IllegalArgumentException("At least one seat must be selected");
        }

        String guestFullName = null;
        String guestEmail = null;
        BookingAccessService.GuestBookingAccess guestAccess = null;

        if (user == null) {
            guestFullName = request.getGuestFullName() == null
                    ? ""
                    : request.getGuestFullName().trim();
            guestEmail = request.getGuestEmail() == null ? "" : request.getGuestEmail().trim();
            if (guestFullName.isBlank()) {
                throw new IllegalArgumentException("Your full name is required for guest checkout");
            }
            if (guestEmail.isBlank() || !guestEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
                throw new IllegalArgumentException("A valid email address is required for guest checkout");
            }
            guestAccess = bookingAccessService.createGuestBookingAccess();
        }

        Showtime showtime = showtimeRepository.findById(request.getShowtimeId())
                .orElseThrow(() -> new IllegalArgumentException("Showtime not found with ID: " + request.getShowtimeId()));

        // 1. Batch fetch all requested seats in 1 query
        List<Seat> seats = seatRepository.findAllById(request.getSeatIds());
        if (seats.size() != request.getSeatIds().size()) {
            throw new IllegalArgumentException("One or more requested seats do not exist");
        }

        // 2. Batch fetch existing MovieSeats for this showtime in 1 query
        List<MovieSeat> existingMovieSeats = movieSeatRepository.findByShowtimeIdAndSeatIdIn(showtime.getId(), request.getSeatIds());
        Map<Long, MovieSeat> movieSeatMap = existingMovieSeats.stream()
                .collect(toMap(movieSeat -> movieSeat.getSeat().getId(), Function.identity()));

        List<MovieSeat> selectedMovieSeats = new ArrayList<>();
        double totalPrice = 0.0;

        // 3. Process seats in memory (0 DB queries inside the loop!)
        for (Seat seat : seats) {
            MovieSeat movieSeat = movieSeatMap.get(seat.getId());
            if (movieSeat == null) {
                movieSeat = new MovieSeat(null, seat, showtime, SeatStatus.AVAILABLE);
            }

            if (movieSeat.getStatus() != SeatStatus.AVAILABLE) {
                throw new SeatAlreadyBookedException("Seat '" + seat.getSeatNumber() + "' is already reserved or booked for this showtime");
            }

            movieSeat.setStatus(SeatStatus.HELD);
            selectedMovieSeats.add(movieSeat);

            double seatPrice = (seat.getSeatType() != null && seat.getSeatType().getPrice() != null)
                    ? seat.getSeatType().getPrice() : 0.0;
            totalPrice += seatPrice;
        }

        // 4. Batch save all MovieSeats in 1 query
        selectedMovieSeats = movieSeatRepository.saveAll(selectedMovieSeats);

        // 5. Create and save Booking
        Booking booking = new Booking(
                null,
                user,
                guestFullName,
                guestEmail,
                guestAccess == null ? null : guestAccess.tokenHash(),
                totalPrice,
                BookingStatus.PENDING,
                null);
        booking = bookingRepository.save(booking);

        // 6. Build and batch save all Reservations in 1 query
        List<Reservation> reservations = new ArrayList<>();
        for (MovieSeat movieSeat : selectedMovieSeats) {
            double seatPrice = (movieSeat.getSeat().getSeatType() != null && movieSeat.getSeat().getSeatType().getPrice() != null)
                    ? movieSeat.getSeat().getSeatType().getPrice() : 0.0;

            Reservation reservation = new Reservation(null, user, movieSeat, booking, ReservationStatus.PENDING, seatPrice, null);
            reservations.add(reservation);
        }
        reservations = reservationRepository.saveAll(reservations);

        BookingResponse response = mapToBookingResponse(booking, reservations, showtime);
        if (guestAccess != null) {
            response.setGuestAccessToken(guestAccess.token());
        }
        return response;
    }

    @Transactional
    public BookingResponse confirmBooking(Long bookingId, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));

        if (booking.getUser() == null || !booking.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized to confirm this booking");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only PENDING bookings can be confirmed. Current status: " + booking.getStatus());
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        List<Reservation> reservations = reservationRepository.findByBookingId(bookingId);
        List<MovieSeat> updatedMovieSeats = new ArrayList<>();
        Showtime showtime = null;

        for (Reservation reservation : reservations) {
            reservation.setStatus(ReservationStatus.CONFIRMED);
            MovieSeat ms = reservation.getMovieSeat();
            ms.setStatus(SeatStatus.BOOKED);
            updatedMovieSeats.add(ms);

            if (showtime == null) {
                showtime = ms.getShowtime();
            }
        }

        reservationRepository.saveAll(reservations);
        movieSeatRepository.saveAll(updatedMovieSeats);

        return mapToBookingResponse(booking, reservations, showtime);
    }

    @Transactional
    public BookingResponse confirmPaidBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            return getBookingResponse(bookingId);
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only pending bookings can be confirmed after payment");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        List<Reservation> reservations = reservationRepository.findByBookingId(bookingId);
        List<MovieSeat> movieSeats = new ArrayList<>();
        Showtime showtime = null;

        for (Reservation reservation : reservations) {
            reservation.setStatus(ReservationStatus.CONFIRMED);

            MovieSeat seat = reservation.getMovieSeat();
            seat.setStatus(SeatStatus.BOOKED);
            movieSeats.add(seat);

            if (showtime == null) {
                showtime = seat.getShowtime();
            }
        }

        bookingRepository.save(booking);
        reservationRepository.saveAll(reservations);
        movieSeatRepository.saveAll(movieSeats);

        return mapToBookingResponse(booking, reservations, showtime);
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));

        if (booking.getUser() == null || !booking.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized to cancel this booking");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        List<Reservation> reservations = reservationRepository.findByBookingId(bookingId);
        List<MovieSeat> updatedMovieSeats = new ArrayList<>();
        Showtime showtime = null;

        for (Reservation reservation : reservations) {
            reservation.setStatus(ReservationStatus.CANCELLED);
            MovieSeat ms = reservation.getMovieSeat();
            ms.setStatus(SeatStatus.AVAILABLE);
            updatedMovieSeats.add(ms);

            if (showtime == null) {
                showtime = ms.getShowtime();
            }
        }

        reservationRepository.saveAll(reservations);
        movieSeatRepository.saveAll(updatedMovieSeats);

        return mapToBookingResponse(booking, reservations, showtime);
    }

    public BookingResponse getBookingResponse(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));
        List<Reservation> reservations = reservationRepository.findByBookingId(bookingId);
        Showtime showtime = reservations.isEmpty() ? null : reservations.get(0).getMovieSeat().getShowtime();
        return mapToBookingResponse(booking, reservations, showtime);
    }

    public BookingResponse getBookingResponse(
            Long bookingId,
            User user,
            String guestAccessToken) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));

        bookingAccessService.requireAccess(booking, user, guestAccessToken);

        List<Reservation> reservations = reservationRepository.findByBookingId(bookingId);
        Showtime showtime = reservations.isEmpty()
                ? null
                : reservations.get(0).getMovieSeat().getShowtime();

        return mapToBookingResponse(booking, reservations, showtime);
    }

    public Booking createBooking(Booking booking) {
        return bookingRepository.save(booking);
    }

    public Optional<Booking> updateBooking(Long id, Booking updated) {
        return bookingRepository.findById(id).map(existing -> {
            if (updated.getUser() != null) existing.setUser(updated.getUser());
            if (updated.getTotalPrice() != null) existing.setTotalPrice(updated.getTotalPrice());
            if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
            return bookingRepository.save(existing);
        });
    }

    public boolean deleteBooking(Long id) {
        if (bookingRepository.existsById(id)) {
            bookingRepository.deleteById(id);
            return true;
        }
        return false;
    }

    private BookingResponse mapToBookingResponse(Booking booking, List<Reservation> reservations, Showtime showtime) {
        List<ReservedSeatResponse> seatResponses = new ArrayList<>();
        for (Reservation r : reservations) {
            Seat seat = r.getMovieSeat().getSeat();
            String seatTypeName = (seat.getSeatType() != null) ? seat.getSeatType().getName() : "Standard";
            seatResponses.add(new ReservedSeatResponse(
                    seat.getId(),
                    seat.getSeatNumber(),
                    seatTypeName,
                    r.getPrice(),
                    r.getStatus().name()
            ));
        }

        String movieTitle = (showtime != null && showtime.getMovie() != null) ? showtime.getMovie().getTitle() : "N/A";
        Long showtimeId = showtime != null ? showtime.getId() : null;

        User bookingUser = booking.getUser();

        return new BookingResponse(
                booking.getId(),
                bookingUser == null ? null : bookingUser.getId(),
                bookingUser == null ? null : bookingUser.getUsername(),
                showtimeId,
                movieTitle,
                booking.getTotalPrice(),
                booking.getStatus().name(),
                seatResponses,
                booking.getCreatedAt()
        );
    }
}

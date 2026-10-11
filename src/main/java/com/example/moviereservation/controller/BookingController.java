package com.example.moviereservation.controller;

import com.example.moviereservation.dto.BookingResponse;
import com.example.moviereservation.dto.CreateBookingRequest;
import com.example.moviereservation.exception.InvalidCredentialsException;
import com.example.moviereservation.model.Booking;
import com.example.moviereservation.model.Role;
import com.example.moviereservation.model.User;
import com.example.moviereservation.repository.UserRepository;
import com.example.moviereservation.security.RequireRole;
import com.example.moviereservation.service.BookingService;
import com.example.moviereservation.service.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private static final Logger logger = LoggerFactory.getLogger(BookingController.class);
    private final BookingService bookingService;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public BookingController(BookingService bookingService, JwtService jwtService, UserRepository userRepository) {
        this.bookingService = bookingService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @GetMapping
    @RequireRole(Role.ADMIN)
    public ResponseEntity<List<Booking>> getAllBookings() {
        logger.info("Fetching all bookings");
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getBookingsByUserId(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long userId) {
        logger.info("Fetching bookings for user ID: {}", userId);

        User user = resolveUserFromToken(authHeader);
        if (!user.getId().equals(userId) && user.getRole() != Role.ADMIN) {
            throw new InvalidCredentialsException("You cannot view another user's bookings");
        }

        return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
    }

    @GetMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Booking> getBookingById(@PathVariable Long id) {
        logger.info("Fetching booking with ID: {}", id);
        return bookingService.getBookingById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<BookingResponse> getBookingDetails(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Booking-Access-Token", required = false) String guestAccessToken,
            @PathVariable Long id) {
        logger.info("Fetching detailed booking response for ID: {}", id);
        return ResponseEntity.ok(
                bookingService.getBookingResponse(id, resolveOptionalUser(authHeader), guestAccessToken));
    }

    @PostMapping("/reserve")
    public ResponseEntity<BookingResponse> createPendingBooking(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody CreateBookingRequest request) {
        logger.info("Creating multi-seat pending booking for showtime ID: {}", request.getShowtimeId());
        User user = resolveOptionalUser(authHeader);
        BookingResponse response = bookingService.createPendingBooking(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        logger.info("Cancelling booking ID: {}", id);
        User user = resolveUserFromToken(authHeader);
        BookingResponse response = bookingService.cancelBooking(id, user);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Void> deleteBooking(@PathVariable Long id) {
        logger.info("Deleting booking with ID: {}", id);
        if (bookingService.deleteBooking(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private User resolveUserFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new InvalidCredentialsException("Authorization token is missing or malformed");
        }
        String token = authHeader.substring(7);
        String username;
        try {
            username = jwtService.extractUsername(token);
        } catch (Exception e) {
            throw new InvalidCredentialsException("Invalid or expired token");
        }
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new InvalidCredentialsException("User not found from token"));
    }

    private User resolveOptionalUser(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) {
            return null;
        }

        return resolveUserFromToken(authHeader);
    }
}

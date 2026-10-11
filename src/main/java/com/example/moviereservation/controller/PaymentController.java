package com.example.moviereservation.controller;
import com.example.moviereservation.exception.InvalidCredentialsException;
import com.example.moviereservation.dto.PaymentStatusResponse;
import com.example.moviereservation.model.User;
import com.example.moviereservation.repository.UserRepository;
import com.example.moviereservation.service.JwtService;
import com.example.moviereservation.service.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService payments;
    private final JwtService jwt;
    private final UserRepository users;

    public PaymentController(PaymentService payments, JwtService jwt, UserRepository users) {
        this.payments = payments;
        this.jwt = jwt;
        this.users = users;
    }

    @PostMapping("/checkout-sessions")
    public ResponseEntity<Map<String, Object>> checkout(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestHeader(value = "X-Booking-Access-Token", required = false) String guestAccessToken,
            @RequestBody Map<String, Long> body) throws Exception {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(payments.createCheckoutSession(
                        optionalUser(auth),
                        guestAccessToken,
                        body.get("bookingId")));
    }

    @PostMapping("/checkout-sessions/{paymentAttemptId}/cancel")
    public ResponseEntity<Map<String, Object>> cancelCheckoutSession(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestHeader(value = "X-Booking-Access-Token", required = false) String guestAccessToken,
            @PathVariable Long paymentAttemptId) throws Exception {
        return ResponseEntity.ok(
                payments.cancelCheckoutSession(optionalUser(auth), guestAccessToken, paymentAttemptId));
    }

    @GetMapping("/bookings/{bookingId}/status")
    public ResponseEntity<PaymentStatusResponse> paymentStatus(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestHeader(value = "X-Booking-Access-Token", required = false) String guestAccessToken,
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(
                payments.getPaymentStatus(optionalUser(auth), guestAccessToken, bookingId));
    }

    @PostMapping(value = "/webhooks/stripe", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> webhook(
            @RequestHeader("Stripe-Signature") String signature,
            @RequestBody String payload) throws Exception {
        payments.processWebhook(payload, signature);
        return ResponseEntity.ok().build();
    }

    private User user(String auth) {
        if (auth == null || !auth.startsWith("Bearer ")) {
            throw new InvalidCredentialsException("Authorization token is missing or malformed");
        }

        return users.findByUsername(jwt.extractUsername(auth.substring(7)))
                .orElseThrow(() -> new InvalidCredentialsException("User not found from token"));
    }

    private User optionalUser(String auth) {
        if (auth == null || auth.isBlank()) {
            return null;
        }

        return user(auth);
    }
}

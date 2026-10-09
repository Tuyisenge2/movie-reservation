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
            @RequestHeader("Authorization") String auth,
            @RequestBody Map<String, Long> body) throws Exception {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(payments.createCheckoutSession(user(auth), body.get("bookingId")));
    }

    @PostMapping("/checkout-sessions/{paymentAttemptId}/cancel")
    public ResponseEntity<Map<String, Object>> cancelCheckoutSession(
            @RequestHeader("Authorization") String auth,
            @PathVariable Long paymentAttemptId) throws Exception {
        return ResponseEntity.ok(
                payments.cancelCheckoutSession(user(auth), paymentAttemptId));
    }

    @GetMapping("/bookings/{bookingId}/status")
    public ResponseEntity<PaymentStatusResponse> paymentStatus(
            @RequestHeader("Authorization") String auth,
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(payments.getPaymentStatus(user(auth), bookingId));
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
}

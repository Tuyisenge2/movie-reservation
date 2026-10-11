package com.example.moviereservation.service;

import com.example.moviereservation.model.Booking;
import com.example.moviereservation.model.BookingStatus;
import com.example.moviereservation.model.PaymentAttempt;
import com.example.moviereservation.model.PaymentAttemptStatus;
import com.example.moviereservation.model.PaymentWebhookEvent;
import com.example.moviereservation.model.PaymentWebhookEventStatus;
import com.example.moviereservation.model.User;
import com.example.moviereservation.dto.PaymentStatusResponse;
import com.example.moviereservation.repository.BookingRepository;
import com.example.moviereservation.repository.PaymentAttemptRepository;
import com.example.moviereservation.repository.PaymentWebhookEventRepository;
import com.stripe.StripeClient;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.StripeObject;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.exception.StripeException; 
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {
    private final PaymentAttemptRepository attempts;
    private final PaymentWebhookEventRepository webhookEvents;
    private final BookingRepository bookings;
    private final BookingService bookingService;
    private final BookingAccessService bookingAccessService;

    @Value("${stripe.secret-key}")
    private String secretKey;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;

    @Value("${stripe.currency}")
    private String currency;

    @Value("${app.frontend-base-url}")
    private String frontendUrl;

    public PaymentService(
            PaymentAttemptRepository attempts,
            PaymentWebhookEventRepository webhookEvents,
            BookingRepository bookings,
            BookingService bookingService,
            BookingAccessService bookingAccessService) {
        this.attempts = attempts;
        this.webhookEvents = webhookEvents;
        this.bookings = bookings;
        this.bookingService = bookingService;
        this.bookingAccessService = bookingAccessService;
    }

    @Transactional
    public Map<String, Object> createCheckoutSession(
            User user,
            String guestAccessToken,
            Long bookingId) throws Exception {
        Booking booking = bookings.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        bookingAccessService.requireAccess(booking, user, guestAccessToken);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("This booking cannot be paid");
        }

        if (secretKey == null || secretKey.isBlank()) {
            throw new IllegalStateException("Stripe test secret key is not configured");
        }

        long amount = BigDecimal.valueOf(booking.getTotalPrice())
                .movePointRight(2)
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();

        PaymentAttempt attempt = attempts.save(
                new PaymentAttempt(
                        booking,
                        UUID.randomUUID().toString(),
                        amount,
                        currency));

        SessionCreateParams.Builder params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(frontendUrl + "/bookings/" + bookingId + "/success?payment=returned")
                .setCancelUrl(
                        frontendUrl
                                + "/checkout/"
                                + bookingId
                                + "?payment=cancelled&attemptId="
                                + attempt.getId())
                .setClientReferenceId(bookingId.toString())
                .putMetadata("booking_id", bookingId.toString())
                .putMetadata("payment_attempt_id", attempt.getId().toString())
                .setPaymentIntentData(
                        SessionCreateParams.PaymentIntentData.builder()
                                .putMetadata("payment_attempt_id", attempt.getId().toString())
                                .build())
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setQuantity(1L)
                                .setPriceData(
                                        SessionCreateParams.LineItem.PriceData.builder()
                                                .setCurrency(currency)
                                                .setUnitAmount(amount)
                                                .setProductData(
                                                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                .setName("Movie reservation #" + bookingId)
                                                                .build())
                                                .build())
                                .build());

        if (booking.getGuestEmail() != null) {
            params.setCustomerEmail(booking.getGuestEmail());
        }

        Session session = new StripeClient(secretKey)
                .v1()
                .checkout()
                .sessions()
                .create(
                        params.build(),
                        RequestOptions.builder()
                                .setIdempotencyKey(attempt.getIdempotencyKey())
                                .build());

        attempt.setProviderSessionId(session.getId());
        attempt.setStatus(PaymentAttemptStatus.OPEN);
        attempts.save(attempt);

        return Map.of(
                "paymentAttemptId", attempt.getId(),
                "checkoutUrl", session.getUrl(),
                "status", attempt.getStatus().name());
    }

    @Transactional
    public Map<String, Object> cancelCheckoutSession(
            User user,
            String guestAccessToken,
            Long paymentAttemptId)
            throws Exception {
        PaymentAttempt attempt = attempts.lockById(paymentAttemptId)
                .orElseThrow(() -> new IllegalArgumentException("Payment attempt not found"));

        bookingAccessService.requireAccess(attempt.getBooking(), user, guestAccessToken);

        if (attempt.getStatus() == PaymentAttemptStatus.CANCELLED
                || attempt.getStatus() == PaymentAttemptStatus.EXPIRED) {
            return Map.of("status", attempt.getStatus().name());
        }

        if (attempt.getStatus() != PaymentAttemptStatus.OPEN) {
            throw new IllegalStateException("Only an open Checkout Session can be cancelled");
        }

        if (attempt.getProviderSessionId() == null || attempt.getProviderSessionId().isBlank()) {
            throw new IllegalStateException("Stripe Checkout Session is missing");
        }

        new StripeClient(secretKey)
                .v1()
                .checkout()
                .sessions()
                .expire(attempt.getProviderSessionId());

        attempt.setStatus(PaymentAttemptStatus.CANCELLED);
        attempts.save(attempt);

        return Map.of("status", attempt.getStatus().name());
    }

    @Transactional(readOnly = true)
    public PaymentStatusResponse getPaymentStatus(
            User user,
            String guestAccessToken,
            Long bookingId) {
        Booking booking = bookings.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        bookingAccessService.requireAccess(booking, user, guestAccessToken);

        String paymentAttemptStatus = attempts
                .findFirstByBookingIdOrderByCreatedAtDesc(bookingId)
                .map(attempt -> attempt.getStatus().name())
                .orElse(null);

        return new PaymentStatusResponse(
                booking.getId(),
                booking.getStatus().name(),
                paymentAttemptStatus);
    }

    @Transactional
    public void processWebhook(String payload, String signature)
            throws SignatureVerificationException , StripeException {
        Event event = Webhook.constructEvent(payload, signature, webhookSecret);

        int inserted = webhookEvents.insertReceived(
                "STRIPE",
                event.getId(),
                event.getType(),
                payload);

        if (inserted == 0) {
            return;
        }

        PaymentWebhookEvent webhookEvent = webhookEvents
                .findByProviderAndProviderEventId("STRIPE", event.getId())
                .orElseThrow(() -> new IllegalStateException("Webhook event was not stored"));

        if (!isSupportedPaymentEvent(event.getType())) {
            webhookEvent.setStatus(PaymentWebhookEventStatus.IGNORED);
            webhookEvent.setProcessedAt(LocalDateTime.now());
            webhookEvents.save(webhookEvent);
            return;
        }

        StripeObject object = event.getDataObjectDeserializer()
                .getObject()
                .orElseThrow(() -> new IllegalArgumentException("Unsupported Stripe event payload"));

        if ("payment_intent.payment_failed".equals(event.getType())) {
            processPaymentIntentFailure((PaymentIntent) object, webhookEvent);
            return;
        }

        Session session = (Session) object;
        PaymentAttempt attempt = attempts.lockByProviderSessionId(session.getId())
                .orElseThrow(() -> new IllegalArgumentException("Unknown Stripe session"));

        webhookEvent.setPaymentAttempt(attempt);

        if (attempt.getStatus() == PaymentAttemptStatus.PAID) {
            webhookEvent.setStatus(PaymentWebhookEventStatus.IGNORED);
            webhookEvent.setProcessedAt(LocalDateTime.now());
            webhookEvents.save(webhookEvent);
            return;
        }

        if ("checkout.session.async_payment_failed".equals(event.getType())) {
            if (attempt.getStatus() != PaymentAttemptStatus.OPEN) {
                markWebhookEventIgnored(webhookEvent);
                return;
            }

            markAttemptFailed(attempt, session, webhookEvent);
            return;
        }

        if ("checkout.session.expired".equals(event.getType())) {
            if (attempt.getStatus() != PaymentAttemptStatus.OPEN) {
                markWebhookEventIgnored(webhookEvent);
                return;
            }

            attempt.setStatus(PaymentAttemptStatus.EXPIRED);
            attempts.save(attempt);
            markWebhookEventProcessed(webhookEvent);
            return;
        }

        boolean paymentMatchesBooking = "paid".equals(session.getPaymentStatus())
                && attempt.getAmountMinor().equals(session.getAmountTotal())
                && attempt.getCurrency().equalsIgnoreCase(session.getCurrency());

        if (!paymentMatchesBooking) {
            webhookEvent.setStatus(PaymentWebhookEventStatus.IGNORED);
            webhookEvent.setProcessedAt(LocalDateTime.now());
            webhookEvents.save(webhookEvent);
            return;
        }

        attempt.setProviderPaymentIntentId(session.getPaymentIntent());
        attempt.setProviderSuccessEventId(event.getId());
        attempt.setStatus(PaymentAttemptStatus.PAID);
        attempt.setPaidAt(LocalDateTime.now());
        attempts.save(attempt);

        bookingService.confirmPaidBooking(attempt.getBooking().getId());

        markWebhookEventProcessed(webhookEvent);
    }

    private boolean isSupportedPaymentEvent(String eventType) {
        return "checkout.session.completed".equals(eventType)
                || "checkout.session.async_payment_succeeded".equals(eventType)
                || "checkout.session.async_payment_failed".equals(eventType)
                || "checkout.session.expired".equals(eventType)
                || "payment_intent.payment_failed".equals(eventType);
    }

    private void processPaymentIntentFailure(
            PaymentIntent paymentIntent,
            PaymentWebhookEvent webhookEvent) throws StripeException {
        Map<String, String> metadata = paymentIntent.getMetadata();
        String paymentAttemptId = metadata == null
                ? null
                : metadata.get("payment_attempt_id");

        if (paymentAttemptId == null || paymentAttemptId.isBlank()) {
            markWebhookEventIgnored(webhookEvent);
            return;
        }

        PaymentAttempt attempt = attempts.lockById(Long.valueOf(paymentAttemptId))
                .orElseThrow(() -> new IllegalArgumentException("Unknown payment attempt"));

        webhookEvent.setPaymentAttempt(attempt);

        if (attempt.getStatus() != PaymentAttemptStatus.OPEN) {
            markWebhookEventIgnored(webhookEvent);
            return;
        }

        new StripeClient(secretKey)
                .v1()
                .checkout()
                .sessions()
                .expire(attempt.getProviderSessionId());

        attempt.setProviderPaymentIntentId(paymentIntent.getId());
        attempt.setStatus(PaymentAttemptStatus.FAILED);
        attempts.save(attempt);

        markWebhookEventProcessed(webhookEvent);
    }

    private void markAttemptFailed(
            PaymentAttempt attempt,
            Session session,
            PaymentWebhookEvent webhookEvent) {
        attempt.setProviderPaymentIntentId(session.getPaymentIntent());
        attempt.setStatus(PaymentAttemptStatus.FAILED);
        attempts.save(attempt);

        markWebhookEventProcessed(webhookEvent);
    }

    private void markWebhookEventProcessed(PaymentWebhookEvent webhookEvent) {
        webhookEvent.setStatus(PaymentWebhookEventStatus.PROCESSED);
        webhookEvent.setProcessedAt(LocalDateTime.now());
        webhookEvents.save(webhookEvent);
    }

    private void markWebhookEventIgnored(PaymentWebhookEvent webhookEvent) {
        webhookEvent.setStatus(PaymentWebhookEventStatus.IGNORED);
        webhookEvent.setProcessedAt(LocalDateTime.now());
        webhookEvents.save(webhookEvent);
    }
}

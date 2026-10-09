package com.example.moviereservation.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_attempts")
public class PaymentAttempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;
    @Column(nullable = false)
    private String provider;

    @Column(name = "provider_session_id")
    private String providerSessionId;

    @Column(name = "provider_payment_intent_id")
    private String providerPaymentIntentId;

    @Column(name = "provider_success_event_id")
    private String providerSuccessEventId;

    @Column(name = "idempotency_key", nullable = false)
    private String idempotencyKey;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentAttemptStatus status;
    @Column(name = "amount_minor", nullable = false)
    private Long amountMinor;

    @Column(nullable = false)
    private String currency;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public PaymentAttempt() {
    }

    public PaymentAttempt(Booking booking, String key, long amountMinor, String currency) {
        this.booking = booking;
        this.provider = "STRIPE";
        this.idempotencyKey = key;
        this.amountMinor = amountMinor;
        this.currency = currency;
        this.status = PaymentAttemptStatus.CREATING;
    }

    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Booking getBooking() {
        return booking;
    }

    public String getProviderSessionId() {
        return providerSessionId;
    }

    public void setProviderSessionId(String value) {
        providerSessionId = value;
    }

    public String getProviderPaymentIntentId() {
        return providerPaymentIntentId;
    }

    public void setProviderPaymentIntentId(String value) {
        providerPaymentIntentId = value;
    }

    public String getProviderSuccessEventId() {
        return providerSuccessEventId;
    }

    public void setProviderSuccessEventId(String value) {
        providerSuccessEventId = value;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public PaymentAttemptStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentAttemptStatus value) {
        status = value;
    }

    public Long getAmountMinor() {
        return amountMinor;
    }

    public String getCurrency() {
        return currency;
    }

    public void setPaidAt(LocalDateTime value) {
        paidAt = value;
    }
}

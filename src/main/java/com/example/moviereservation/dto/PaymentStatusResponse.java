package com.example.moviereservation.dto;

public class PaymentStatusResponse {

    private Long bookingId;
    private String bookingStatus;
    private String paymentAttemptStatus;

    public PaymentStatusResponse() {
    }

    public PaymentStatusResponse(
            Long bookingId,
            String bookingStatus,
            String paymentAttemptStatus) {
        this.bookingId = bookingId;
        this.bookingStatus = bookingStatus;
        this.paymentAttemptStatus = paymentAttemptStatus;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public String getPaymentAttemptStatus() {
        return paymentAttemptStatus;
    }
}

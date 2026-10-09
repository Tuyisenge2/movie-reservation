package com.example.moviereservation.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminBookingResponse {
    private Long bookingId;
    private String username;
    private String fullName;
    private Double totalPrice;
    private String status;
    private List<ReservedSeatResponse> seats;
    private LocalDateTime createdAt;

    public AdminBookingResponse() {
    }

    public AdminBookingResponse(
            Long bookingId,
            String username,
            String fullName,
            Double totalPrice,
            String status,
            List<ReservedSeatResponse> seats,
            LocalDateTime createdAt) {
        this.bookingId = bookingId;
        this.username = username;
        this.fullName = fullName;
        this.totalPrice = totalPrice;
        this.status = status;
        this.seats = seats;
        this.createdAt = createdAt;
    }

    public Long getBookingId() { return bookingId; }
    public String getUsername() { return username; }
    public String getFullName() { return fullName; }
    public Double getTotalPrice() { return totalPrice; }
    public String getStatus() { return status; }
    public List<ReservedSeatResponse> getSeats() { return seats; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}

package com.example.moviereservation.dto;

import java.time.LocalDateTime;
import java.util.List;

public class BookingResponse {

    private Long bookingId;
    private Long userId;
    private String username;
    private Long showtimeId;
    private String movieTitle;
    private Double totalPrice;
    private String status;
    private List<ReservedSeatResponse> reservedSeats;
    private LocalDateTime createdAt;
    private String guestAccessToken;

    public BookingResponse() {
    }

    public BookingResponse(Long bookingId, Long userId, String username, Long showtimeId, String movieTitle, Double totalPrice, String status, List<ReservedSeatResponse> reservedSeats, LocalDateTime createdAt) {
        this.bookingId = bookingId;
        this.userId = userId;
        this.username = username;
        this.showtimeId = showtimeId;
        this.movieTitle = movieTitle;
        this.totalPrice = totalPrice;
        this.status = status;
        this.reservedSeats = reservedSeats;
        this.createdAt = createdAt;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public Long getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Long showtimeId) {
        this.showtimeId = showtimeId;
    }

    public String getMovieTitle() {
        return movieTitle;
    }

    public void setMovieTitle(String movieTitle) {
        this.movieTitle = movieTitle;
    }

    public Double getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(Double totalPrice) {
        this.totalPrice = totalPrice;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<ReservedSeatResponse> getReservedSeats() {
        return reservedSeats;
    }

    public void setReservedSeats(List<ReservedSeatResponse> reservedSeats) {
        this.reservedSeats = reservedSeats;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getGuestAccessToken() {
        return guestAccessToken;
    }

    public void setGuestAccessToken(String guestAccessToken) {
        this.guestAccessToken = guestAccessToken;
    }
}

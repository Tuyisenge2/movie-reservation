package com.example.moviereservation.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminShowtimeOverviewResponse {
    private Long showtimeId;
    private String movieTitle;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int totalSeats;
    private int availableSeats;
    private int heldSeats;
    private int bookedSeats;
    private List<AdminSeatResponse> seats;
    private List<AdminBookingResponse> bookings;

    public AdminShowtimeOverviewResponse(
            Long showtimeId,
            String movieTitle,
            LocalDateTime startTime,
            LocalDateTime endTime,
            int totalSeats,
            int availableSeats,
            int heldSeats,
            int bookedSeats,
            List<AdminSeatResponse> seats,
            List<AdminBookingResponse> bookings) {
        this.showtimeId = showtimeId;
        this.movieTitle = movieTitle;
        this.startTime = startTime;
        this.endTime = endTime;
        this.totalSeats = totalSeats;
        this.availableSeats = availableSeats;
        this.heldSeats = heldSeats;
        this.bookedSeats = bookedSeats;
        this.seats = seats;
        this.bookings = bookings;
    }

    public Long getShowtimeId() { return showtimeId; }
    public String getMovieTitle() { return movieTitle; }
    public LocalDateTime getStartTime() { return startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public int getTotalSeats() { return totalSeats; }
    public int getAvailableSeats() { return availableSeats; }
    public int getHeldSeats() { return heldSeats; }
    public int getBookedSeats() { return bookedSeats; }
    public List<AdminSeatResponse> getSeats() { return seats; }
    public List<AdminBookingResponse> getBookings() { return bookings; }
}

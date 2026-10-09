package com.example.moviereservation.dto;

import com.example.moviereservation.model.SeatStatus;

public class AdminSeatResponse {
    private Long id;
    private String seatNumber;
    private String seatType;
    private Double price;
    private SeatStatus status;

    public AdminSeatResponse() {
    }

    public AdminSeatResponse(
            Long id,
            String seatNumber,
            String seatType,
            Double price,
            SeatStatus status) {
        this.id = id;
        this.seatNumber = seatNumber;
        this.seatType = seatType;
        this.price = price;
        this.status = status;
    }

    public Long getId() { return id; }
    public String getSeatNumber() { return seatNumber; }
    public String getSeatType() { return seatType; }
    public Double getPrice() { return price; }
    public SeatStatus getStatus() { return status; }
}

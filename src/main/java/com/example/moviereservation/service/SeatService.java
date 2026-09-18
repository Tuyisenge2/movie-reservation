package com.example.moviereservation.service;

import com.example.moviereservation.model.Seat;
import com.example.moviereservation.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SeatService {

    private final SeatRepository seatRepository;

    public SeatService(SeatRepository seatRepository) {
        this.seatRepository = seatRepository;
    }

    public List<Seat> getAllSeats() {
        return seatRepository.findAll();
    }

    public Optional<Seat> getSeatById(Long id) {
        return seatRepository.findById(id);
    }

    public Seat createSeat(Seat seat) {
        return seatRepository.save(seat);
    }

    public Optional<Seat> updateSeat(Long id, Seat updated) {
        return seatRepository.findById(id).map(existing -> {
            if (updated.getSeatNumber() != null) existing.setSeatNumber(updated.getSeatNumber());
            if (updated.getSeatType() != null) existing.setSeatType(updated.getSeatType());
            return seatRepository.save(existing);
        });
    }

    public boolean deleteSeat(Long id) {
        if (seatRepository.existsById(id)) {
            seatRepository.deleteById(id);
            return true;
        }
        return false;
    }
}


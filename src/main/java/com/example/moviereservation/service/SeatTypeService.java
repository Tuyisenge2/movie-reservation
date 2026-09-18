package com.example.moviereservation.service;

import com.example.moviereservation.model.SeatType;
import com.example.moviereservation.repository.SeatTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SeatTypeService {

    private final SeatTypeRepository seatTypeRepository;

    public SeatTypeService(SeatTypeRepository seatTypeRepository) {
        this.seatTypeRepository = seatTypeRepository;
    }

    public List<SeatType> getAllSeatTypes() {
        return seatTypeRepository.findAll();
    }

    public Optional<SeatType> getSeatTypeById(Long id) {
        return seatTypeRepository.findById(id);
    }

    public SeatType createSeatType(SeatType seatType) {
        return seatTypeRepository.save(seatType);
    }

    public Optional<SeatType> updateSeatType(Long id, SeatType updated) {
        return seatTypeRepository.findById(id).map(existing -> {
            if (updated.getName() != null) existing.setName(updated.getName());
            if (updated.getPrice() != null) existing.setPrice(updated.getPrice());
            return seatTypeRepository.save(existing);
        });
    }

    public boolean deleteSeatType(Long id) {
        if (seatTypeRepository.existsById(id)) {
            seatTypeRepository.deleteById(id);
            return true;
        }
        return false;
    }
}


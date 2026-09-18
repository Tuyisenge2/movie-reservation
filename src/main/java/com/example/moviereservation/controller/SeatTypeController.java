package com.example.moviereservation.controller;

import com.example.moviereservation.model.SeatType;
import com.example.moviereservation.service.SeatTypeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seat-types")
public class SeatTypeController {

    private static final Logger logger = LoggerFactory.getLogger(SeatTypeController.class);
    private final SeatTypeService seatTypeService;

    public SeatTypeController(SeatTypeService seatTypeService) {
        this.seatTypeService = seatTypeService;
    }

    @GetMapping
    public ResponseEntity<List<SeatType>> getAllSeatTypes() {
        logger.info("Fetching all seat types");
        return ResponseEntity.ok(seatTypeService.getAllSeatTypes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SeatType> getSeatTypeById(@PathVariable Long id) {
        logger.info("Fetching seat type with ID: {}", id);
        return seatTypeService.getSeatTypeById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<SeatType> createSeatType(@RequestBody SeatType seatType) {
        logger.info("Creating seat type: {}", seatType.getName());
        SeatType created = seatTypeService.createSeatType(seatType);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SeatType> updateSeatType(@PathVariable Long id, @RequestBody SeatType seatType) {
        logger.info("Updating seat type with ID: {}", id);
        return seatTypeService.updateSeatType(id, seatType)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSeatType(@PathVariable Long id) {
        logger.info("Deleting seat type with ID: {}", id);
        if (seatTypeService.deleteSeatType(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}


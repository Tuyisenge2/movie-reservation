package com.example.moviereservation.controller;

import com.example.moviereservation.model.Role;
import com.example.moviereservation.model.Showtime;
import com.example.moviereservation.security.RequireRole;
import com.example.moviereservation.service.ShowtimeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

    private static final Logger logger = LoggerFactory.getLogger(ShowtimeController.class);
    private final ShowtimeService showtimeService;

    public ShowtimeController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    @GetMapping
    public ResponseEntity<List<Showtime>> getAllShowtimes() {
        logger.info("Fetching all showtimes");
        return ResponseEntity.ok(showtimeService.getAllShowtimes());
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<Showtime>> getShowtimesByMovieId(@PathVariable Long movieId) {
        logger.info("Fetching showtimes for movie ID: {}", movieId);
        return ResponseEntity.ok(showtimeService.getShowtimesByMovieId(movieId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Showtime> getShowtimeById(@PathVariable Long id) {
        logger.info("Fetching showtime with ID: {}", id);
        return showtimeService.getShowtimeById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Showtime> createShowtime(@RequestBody Showtime showtime) {
        logger.info("Creating new showtime");
        Showtime created = showtimeService.createShowtime(showtime);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Showtime> updateShowtime(@PathVariable Long id, @RequestBody Showtime showtime) {
        logger.info("Updating showtime with ID: {}", id);
        return showtimeService.updateShowtime(id, showtime)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Void> deleteShowtime(@PathVariable Long id) {
        logger.info("Deleting showtime with ID: {}", id);
        if (showtimeService.deleteShowtime(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}


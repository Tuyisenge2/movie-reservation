package com.example.moviereservation.controller;

import com.example.moviereservation.model.MovieSeat;
import com.example.moviereservation.model.SeatStatus;
import com.example.moviereservation.service.MovieSeatService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movie-seats")
public class MovieSeatController {

    private static final Logger logger = LoggerFactory.getLogger(MovieSeatController.class);
    private final MovieSeatService movieSeatService;

    public MovieSeatController(MovieSeatService movieSeatService) {
        this.movieSeatService = movieSeatService;
    }

    @GetMapping
    public ResponseEntity<List<MovieSeat>> getAllMovieSeats() {
        logger.info("Fetching all movie seats");
        return ResponseEntity.ok(movieSeatService.getAllMovieSeats());
    }

    @GetMapping("/showtime/{showtimeId}")
    public ResponseEntity<List<MovieSeat>> getMovieSeatsByShowtime(@PathVariable Long showtimeId) {
        logger.info("Fetching movie seats for showtime ID: {}", showtimeId);
        return ResponseEntity.ok(movieSeatService.getMovieSeatsByShowtime(showtimeId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieSeat> getMovieSeatById(@PathVariable Long id) {
        logger.info("Fetching movie seat with ID: {}", id);
        return movieSeatService.getMovieSeatById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<MovieSeat> createMovieSeat(@RequestBody MovieSeat movieSeat) {
        logger.info("Creating movie seat");
        MovieSeat created = movieSeatService.createMovieSeat(movieSeat);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<MovieSeat> updateMovieSeatStatus(@PathVariable Long id, @RequestParam SeatStatus status) {
        logger.info("Updating movie seat status for ID {} to {}", id, status);
        return movieSeatService.updateMovieSeatStatus(id, status)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovieSeat(@PathVariable Long id) {
        logger.info("Deleting movie seat with ID: {}", id);
        if (movieSeatService.deleteMovieSeat(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}


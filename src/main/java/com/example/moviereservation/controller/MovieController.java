package com.example.moviereservation.controller;

import com.example.moviereservation.model.Movie;
import com.example.moviereservation.model.Role;
import com.example.moviereservation.security.RequireRole;
import com.example.moviereservation.service.MovieService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private static final Logger logger = LoggerFactory.getLogger(MovieController.class);
    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        logger.info("Fetching all movies from database");
        return ResponseEntity.ok(movieService.getAllMovies());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id) {
        logger.info("Fetching movie with ID: {}", id);
        return movieService.getMovieById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    logger.warn("Movie with ID {} not found", id);
                    return ResponseEntity.notFound().build();
                });
    }

    @PostMapping
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Movie> createMovie(@RequestBody Movie movie) {
        logger.info("Creating a new movie: '{}'", movie.getTitle());
        Movie created = movieService.createMovie(movie);
        logger.info("Movie created successfully in database with ID: {}", created.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Movie> updateMovie(@PathVariable Long id, @RequestBody Movie movie) {
        logger.info("Updating movie with ID: {}", id);
        return movieService.updateMovie(id, movie)
                .map(updated -> {
                    logger.info("Movie with ID {} updated successfully", id);
                    return ResponseEntity.ok(updated);
                })
                .orElseGet(() -> {
                    logger.warn("Movie with ID {} not found for update", id);
                    return ResponseEntity.notFound().build();
                });
    }

    @DeleteMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id) {
        logger.info("Deleting movie with ID: {}", id);
        if (movieService.deleteMovie(id)) {
            logger.info("Movie with ID {} deleted successfully", id);
            return ResponseEntity.noContent().build();
        }
        logger.warn("Movie with ID {} not found for deletion", id);
        return ResponseEntity.notFound().build();
    }
}

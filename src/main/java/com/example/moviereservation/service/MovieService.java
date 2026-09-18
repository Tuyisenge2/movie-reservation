package com.example.moviereservation.service;

import com.example.moviereservation.model.Movie;
import com.example.moviereservation.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MovieService {
    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }

    public Optional<Movie> getMovieById(Long id) {
        return movieRepository.findById(id);
    }

    public Movie createMovie(Movie movie) {
        return movieRepository.save(movie);
    }

    public Optional<Movie> updateMovie(Long id, Movie updatedMovie) {
        return movieRepository.findById(id).map(existing -> {
            if (updatedMovie.getTitle() != null) existing.setTitle(updatedMovie.getTitle());
            if (updatedMovie.getDescription() != null) existing.setDescription(updatedMovie.getDescription());
            if (updatedMovie.getGenre() != null) existing.setGenre(updatedMovie.getGenre());
            if (updatedMovie.getDurationMinutes() != null) existing.setDurationMinutes(updatedMovie.getDurationMinutes());
            if (updatedMovie.getRating() != null) existing.setRating(updatedMovie.getRating());
            if (updatedMovie.getPosterUrl() != null) existing.setPosterUrl(updatedMovie.getPosterUrl());
            return movieRepository.save(existing);
        });
    }

    public boolean deleteMovie(Long id) {
        if (movieRepository.existsById(id)) {
            movieRepository.deleteById(id);
            return true;
        }
        return false;
    }
}

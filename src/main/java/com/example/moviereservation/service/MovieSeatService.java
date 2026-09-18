package com.example.moviereservation.service;

import com.example.moviereservation.model.MovieSeat;
import com.example.moviereservation.model.SeatStatus;
import com.example.moviereservation.repository.MovieSeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MovieSeatService {

    private final MovieSeatRepository movieSeatRepository;

    public MovieSeatService(MovieSeatRepository movieSeatRepository) {
        this.movieSeatRepository = movieSeatRepository;
    }

    public List<MovieSeat> getAllMovieSeats() {
        return movieSeatRepository.findAll();
    }

    public List<MovieSeat> getMovieSeatsByShowtime(Long showtimeId) {
        return movieSeatRepository.findByShowtimeId(showtimeId);
    }

    public Optional<MovieSeat> getMovieSeatById(Long id) {
        return movieSeatRepository.findById(id);
    }

    public MovieSeat createMovieSeat(MovieSeat movieSeat) {
        return movieSeatRepository.save(movieSeat);
    }

    public Optional<MovieSeat> updateMovieSeatStatus(Long id, SeatStatus status) {
        return movieSeatRepository.findById(id).map(existing -> {
            existing.setStatus(status);
            return movieSeatRepository.save(existing);
        });
    }

    public boolean deleteMovieSeat(Long id) {
        if (movieSeatRepository.existsById(id)) {
            movieSeatRepository.deleteById(id);
            return true;
        }
        return false;
    }
}


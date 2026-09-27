package com.example.moviereservation.repository;

import com.example.moviereservation.model.MovieSeat;
import com.example.moviereservation.model.SeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MovieSeatRepository extends JpaRepository<MovieSeat, Long> {
    List<MovieSeat> findByShowtimeId(Long showtimeId);
    List<MovieSeat> findByShowtimeIdAndStatus(Long showtimeId, SeatStatus status);
    Optional<MovieSeat> findByShowtimeIdAndSeatId(Long showtimeId, Long seatId);
    List<MovieSeat> findByShowtimeIdAndSeatIdIn(Long showtimeId, List<Long> seatIds);
}

package com.example.moviereservation.repository;

import com.example.moviereservation.model.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {

    List<Showtime> findByMovieId(Long movieId);

    @Query("SELECT COUNT(s) > 0 FROM Showtime s WHERE s.startTime < :endTime AND s.endTime > :startTime")
    boolean existsOverlappingShowtime(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);
}

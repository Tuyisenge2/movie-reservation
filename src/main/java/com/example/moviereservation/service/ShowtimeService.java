package com.example.moviereservation.service;

import com.example.moviereservation.exception.ShowtimeConflictException;
import com.example.moviereservation.model.Showtime;
import com.example.moviereservation.repository.ShowtimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ShowtimeService {

    private final ShowtimeRepository showtimeRepository;

    public ShowtimeService(ShowtimeRepository showtimeRepository) {
        this.showtimeRepository = showtimeRepository;
    }

    public List<Showtime> getAllShowtimes() {
        return showtimeRepository.findAll();
    }

    public List<Showtime> getShowtimesByMovieId(Long movieId) {
        return showtimeRepository.findByMovieId(movieId);
    }

    public Optional<Showtime> getShowtimeById(Long id) {
        return showtimeRepository.findById(id);
    }

    public Showtime createShowtime(Showtime showtime) {
        validateTimeframe(showtime.getStartTime(), showtime.getEndTime());

        if (showtimeRepository.existsOverlappingShowtime(showtime.getStartTime(), showtime.getEndTime())) {
            throw new ShowtimeConflictException("Showtime overlaps with an existing showtime in the specified timeframe");
        }

        return showtimeRepository.save(showtime);
    }

    public Optional<Showtime> updateShowtime(Long id, Showtime updated) {
        return showtimeRepository.findById(id).map(existing -> {
            LocalDateTime newStart = updated.getStartTime() != null ? updated.getStartTime() : existing.getStartTime();
            LocalDateTime newEnd = updated.getEndTime() != null ? updated.getEndTime() : existing.getEndTime();

            validateTimeframe(newStart, newEnd);

            if (showtimeRepository.existsOverlappingShowtime(newStart, newEnd)) {
                throw new ShowtimeConflictException("Showtime overlaps with an existing showtime in the specified timeframe");
            }

            if (updated.getMovie() != null) existing.setMovie(updated.getMovie());
            existing.setStartTime(newStart);
            existing.setEndTime(newEnd);

            return showtimeRepository.save(existing);
        });
    }

    public boolean deleteShowtime(Long id) {
        if (showtimeRepository.existsById(id)) {
            showtimeRepository.deleteById(id);
            return true;
        }
        return false;
    }

    private void validateTimeframe(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime == null || endTime == null) {
            throw new ShowtimeConflictException("Start time and end time are required");
        }
        if (!startTime.isBefore(endTime)) {
            throw new ShowtimeConflictException("Start time must be before end time");
        }
    }
}

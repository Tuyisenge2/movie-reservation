CREATE UNIQUE INDEX uq_reservations_active_movie_seat
    ON reservations (movie_seat_id)
    WHERE status IN ('PENDING', 'CONFIRMED');

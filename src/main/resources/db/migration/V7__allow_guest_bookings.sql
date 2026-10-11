ALTER TABLE bookings
    ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE bookings
    ADD COLUMN guest_full_name VARCHAR(150),
    ADD COLUMN guest_email VARCHAR(150),
    ADD COLUMN guest_access_token_hash VARCHAR(64);

ALTER TABLE reservations
    ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE bookings
    ADD CONSTRAINT ck_bookings_registered_or_guest_customer
    CHECK (
        (
            user_id IS NOT NULL
            AND guest_full_name IS NULL
            AND guest_email IS NULL
            AND guest_access_token_hash IS NULL
        )
        OR
        (
            user_id IS NULL
            AND guest_full_name IS NOT NULL
            AND guest_email IS NOT NULL
            AND guest_access_token_hash IS NOT NULL
        )
    );

CREATE UNIQUE INDEX uq_bookings_guest_access_token_hash
    ON bookings (guest_access_token_hash)
    WHERE guest_access_token_hash IS NOT NULL;

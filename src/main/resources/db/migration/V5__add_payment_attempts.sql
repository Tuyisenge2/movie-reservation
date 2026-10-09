CREATE TABLE payment_attempts (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    provider VARCHAR(30) NOT NULL,
    provider_session_id VARCHAR(255) UNIQUE,
    provider_payment_intent_id VARCHAR(255) UNIQUE,
    provider_success_event_id VARCHAR(255) UNIQUE,
    idempotency_key VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(40) NOT NULL,
    amount_minor BIGINT NOT NULL CHECK (amount_minor >= 0),
    currency CHAR(3) NOT NULL,
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX uq_payment_attempts_active_booking
    ON payment_attempts (booking_id)
    WHERE status IN ('CREATING', 'OPEN');

CREATE UNIQUE INDEX uq_payment_attempts_paid_booking
    ON payment_attempts (booking_id)
    WHERE status = 'PAID';

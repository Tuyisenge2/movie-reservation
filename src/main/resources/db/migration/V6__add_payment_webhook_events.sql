CREATE TABLE payment_webhook_events (
    id BIGSERIAL PRIMARY KEY,
    payment_attempt_id BIGINT REFERENCES payment_attempts(id) ON DELETE SET NULL,
    provider VARCHAR(30) NOT NULL,
    provider_event_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL,
    payload TEXT NOT NULL,
    error_message TEXT,
    received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP
);

CREATE UNIQUE INDEX uq_payment_webhook_events_provider_event
    ON payment_webhook_events (provider, provider_event_id);

CREATE INDEX idx_payment_webhook_events_payment_attempt
    ON payment_webhook_events (payment_attempt_id);

package com.example.moviereservation.repository;

import com.example.moviereservation.model.PaymentWebhookEvent;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PaymentWebhookEventRepository extends JpaRepository<PaymentWebhookEvent, Long> {
    Optional<PaymentWebhookEvent> findByProviderAndProviderEventId(
            String provider,
            String providerEventId);

    @Modifying
    @Query(value = """
            INSERT INTO payment_webhook_events (
                provider,
                provider_event_id,
                event_type,
                status,
                payload,
                received_at
            )
            VALUES (
                :provider,
                :providerEventId,
                :eventType,
                'RECEIVED',
                :payload,
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (provider, provider_event_id) DO NOTHING
            """, nativeQuery = true)
    int insertReceived(
            @Param("provider") String provider,
            @Param("providerEventId") String providerEventId,
            @Param("eventType") String eventType,
            @Param("payload") String payload);
}

package com.example.moviereservation.repository;
import com.example.moviereservation.model.PaymentAttempt;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PaymentAttemptRepository extends JpaRepository<PaymentAttempt, Long> {
    Optional<PaymentAttempt> findByProviderSessionId(String sessionId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from PaymentAttempt p where p.providerSessionId = :sessionId")
    Optional<PaymentAttempt> lockByProviderSessionId(String sessionId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from PaymentAttempt p where p.id = :paymentAttemptId")
    Optional<PaymentAttempt> lockById(@Param("paymentAttemptId") Long paymentAttemptId);

    Optional<PaymentAttempt> findFirstByBookingIdOrderByCreatedAtDesc(Long bookingId);
}

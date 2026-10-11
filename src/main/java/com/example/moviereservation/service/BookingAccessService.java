package com.example.moviereservation.service;

import com.example.moviereservation.model.Booking;
import com.example.moviereservation.model.User;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import org.springframework.stereotype.Service;

@Service
public class BookingAccessService {

    private final SecureRandom secureRandom = new SecureRandom();

    public GuestBookingAccess createGuestBookingAccess() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        return new GuestBookingAccess(token, hash(token));
    }

    public void requireAccess(Booking booking, User user, String guestAccessToken) {
        if (booking.getUser() != null) {
            if (user != null && booking.getUser().getId().equals(user.getId())) {
                return;
            }

            throw new IllegalArgumentException("You cannot access this booking");
        }

        if (guestAccessToken == null || guestAccessToken.isBlank()) {
            throw new IllegalArgumentException("Guest booking access token is required");
        }

        String tokenHash = booking.getGuestAccessTokenHash();
        if (tokenHash == null || !MessageDigest.isEqual(
                tokenHash.getBytes(StandardCharsets.UTF_8),
                hash(guestAccessToken).getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalArgumentException("You cannot access this booking");
        }
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    public record GuestBookingAccess(String token, String tokenHash) {
    }
}

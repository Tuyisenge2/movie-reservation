package com.example.moviereservation.service;

import com.example.moviereservation.dto.AuthResponse;
import com.example.moviereservation.dto.LoginRequest;
import com.example.moviereservation.dto.RegisterRequest;
import com.example.moviereservation.dto.UserResponse;
import com.example.moviereservation.exception.InvalidCredentialsException;
import com.example.moviereservation.exception.UserAlreadyExistsException;
import com.example.moviereservation.model.Role;
import com.example.moviereservation.model.User;
import com.example.moviereservation.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new UserAlreadyExistsException("Username '" + request.getUsername() + "' is already taken");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("Email '" + request.getEmail() + "' is already registered");
        }

        String hashedPassword = passwordEncoder.encode(request.getPassword());

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(hashedPassword);
        user.setFullName(request.getFullName());
        user.setRole(Role.USER); // Enforce secure default USER role for self-registration

        User saved = userRepository.save(user);
        logger.info("Registered new user with ID: {}, username: {}, role: {}", saved.getId(), saved.getUsername(), saved.getRole());

        String token = jwtService.generateToken(saved.getUsername(), saved.getRole().name());
        return new AuthResponse(token, UserResponse.fromUser(saved));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid username or password");
        }

        logger.info("User logged in successfully: {}, role: {}", user.getUsername(), user.getRole());
        String token = jwtService.generateToken(user.getUsername(), user.getRole().name());
        return new AuthResponse(token, UserResponse.fromUser(user));
    }
}


package com.example.moviereservation.security;

import com.example.moviereservation.exception.AccessDeniedException;
import com.example.moviereservation.exception.InvalidCredentialsException;
import com.example.moviereservation.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

// define the request interceptor to check for jwt  and role before processing the request
@Component
public class JwtRoleInterceptor implements HandlerInterceptor {

    private final JwtService jwtService;

    public JwtRoleInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        RequireRole requireRole = handlerMethod.getMethodAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = handlerMethod.getBeanType().getAnnotation(RequireRole.class);
        }

        if (requireRole == null) {
            return true;
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new InvalidCredentialsException("Authorization token is missing or malformed");
        }

        String token = authHeader.substring(7);
        String roleStr;
        try {
            roleStr = jwtService.extractRole(token);
        } catch (Exception e) {
            throw new InvalidCredentialsException("Invalid or expired token");
        }

        if (roleStr == null || !roleStr.equalsIgnoreCase(requireRole.value().name())) {
            throw new AccessDeniedException("Access denied: " + requireRole.value() + " role required");
        }

        return true;
    }
}


package com.example.moviereservation.controller;

import com.example.moviereservation.dto.AdminShowtimeOverviewResponse;
import com.example.moviereservation.model.Role;
import com.example.moviereservation.security.RequireRole;
import com.example.moviereservation.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequireRole(Role.ADMIN)
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/showtimes/{showtimeId}/overview")
    public ResponseEntity<AdminShowtimeOverviewResponse> showtimeOverview(
            @PathVariable Long showtimeId) {
        return ResponseEntity.ok(adminService.getShowtimeOverview(showtimeId));
    }
}

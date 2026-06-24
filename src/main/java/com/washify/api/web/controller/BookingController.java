package com.washify.api.web.controller;

import com.washify.api.core.dto.BookingRequest;
import com.washify.api.core.dto.BookingResponse;
import com.washify.api.core.dto.UserStatsResponse;
import java.util.List;
import com.washify.api.core.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> create(
            Authentication authentication,
            @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.createBooking(authentication.getName(), request));
    }

    @GetMapping("/user")
    public ResponseEntity<List<BookingResponse>> getUserBookings(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getUserBookings(authentication.getName()));
    }

    @GetMapping("/stats")
    public ResponseEntity<UserStatsResponse> getUserStats(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getUserStats(authentication.getName()));
    }

    @GetMapping("/owner")
    public ResponseEntity<List<BookingResponse>> getOwnerBookings(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(authentication.getName()));
    }
}

package com.washify.api.core.service;

import com.washify.api.core.domain.Booking;
import com.washify.api.core.domain.BookingStatus;
import com.washify.api.core.domain.ServiceEntity;
import com.washify.api.core.domain.User;
import com.washify.api.core.domain.WashStation;
import com.washify.api.core.dto.BookingRequest;
import com.washify.api.core.dto.BookingResponse;
import com.washify.api.infrastructure.repository.BookingRepository;
import com.washify.api.infrastructure.repository.ServiceRepository;
import com.washify.api.infrastructure.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private ServiceRepository serviceRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks
    private BookingService bookingService;

    private WashStation buildStation() {
        WashStation station = new WashStation();
        station.setId(1L);
        station.setName("Test Station");
        return station;
    }

    @Test
    void shouldThrowWhenIntervalIsOccupied() {
        LocalDateTime start = LocalDateTime.now().plusHours(1);
        User user = new User();
        user.setEmail("user@test.com");

        ServiceEntity service = new ServiceEntity();
        service.setDurationMinutes(30);
        service.setWashStation(buildStation());

        when(userRepository.findByEmail("user@test.com")).thenReturn(Optional.of(user));
        when(serviceRepository.findById(1L)).thenReturn(Optional.of(service));
        when(bookingRepository.findOverlappingBookings(any(), any(), any()))
                .thenReturn(List.of(new Booking()));

        assertThrows(ResponseStatusException.class, () ->
                bookingService.createBooking("user@test.com", new BookingRequest(1L, start)));
    }

    @Test
    void shouldCreateBookingSuccessfully() {
        LocalDateTime start = LocalDateTime.now().plusDays(1);
        User user = new User();
        user.setEmail("user@test.com");

        WashStation station = buildStation();

        ServiceEntity service = new ServiceEntity();
        service.setId(1L);
        service.setName("Spalare");
        service.setDurationMinutes(45);
        service.setPrice(50.0);
        service.setWashStation(station);

        when(userRepository.findByEmail("user@test.com")).thenReturn(Optional.of(user));
        when(serviceRepository.findById(1L)).thenReturn(Optional.of(service));
        when(bookingRepository.findOverlappingBookings(any(), any(), any()))
                .thenReturn(Collections.emptyList());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setStatus(BookingStatus.PENDING);
            return b;
        });

        BookingResponse result = bookingService.createBooking("user@test.com", new BookingRequest(1L, start));

        assertNotNull(result);
        assertEquals(50.0, result.getPrice());
        assertEquals("PENDING", result.getStatus());
        verify(bookingRepository, times(1)).save(any());
    }

    @Test
    void shouldThrowWhenServiceNotFound() {
        User user = new User();
        user.setEmail("user@test.com");

        when(userRepository.findByEmail("user@test.com")).thenReturn(Optional.of(user));
        when(serviceRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () ->
                bookingService.createBooking("user@test.com",
                        new BookingRequest(99L, LocalDateTime.now().plusDays(1))));
    }
}

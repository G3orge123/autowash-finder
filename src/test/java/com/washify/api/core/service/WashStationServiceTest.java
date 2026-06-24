package com.washify.api.core.service;

import com.washify.api.core.domain.User;
import com.washify.api.core.domain.WashStation;
import com.washify.api.core.dto.WashStationRequest;
import com.washify.api.core.dto.WashStationResponse;
import com.washify.api.infrastructure.repository.BookingRepository;
import com.washify.api.infrastructure.repository.PromotionRepository;
import com.washify.api.infrastructure.repository.ServiceRepository;
import com.washify.api.infrastructure.repository.UserRepository;
import com.washify.api.infrastructure.repository.WashStationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WashStationServiceTest {

    @Mock private WashStationRepository washStationRepository;
    @Mock private UserRepository userRepository;
    @Mock private ServiceRepository serviceRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private PromotionRepository promotionRepository;

    @InjectMocks
    private WashStationService washStationService;

    private WashStation buildSavedStation(Long id, String name, User owner) {
        WashStation s = new WashStation();
        s.setId(id);
        s.setName(name);
        s.setOwner(owner);
        return s;
    }

    @Test
    void shouldCreateStationSuccessfully() {
        WashStationRequest request = new WashStationRequest("Carwash Rapid", "Str. Libertatii 1", 44.4, 26.1, null);

        User owner = new User();
        owner.setId(1L);
        owner.setEmail("owner@test.com");

        WashStation saved = buildSavedStation(1L, "Carwash Rapid", owner);

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(owner));
        when(washStationRepository.save(any(WashStation.class))).thenReturn(saved);
        when(serviceRepository.findByWashStationId(1L)).thenReturn(Collections.emptyList());
        when(promotionRepository.findActiveByStationId(eq(1L), any(LocalDate.class))).thenReturn(Collections.emptyList());

        WashStationResponse result = washStationService.createStation(request, "owner@test.com");

        assertNotNull(result);
        assertEquals("Carwash Rapid", result.getName());
        verify(washStationRepository).save(any());
    }

    @Test
    void shouldThrowWhenOwnerNotFound() {
        WashStationRequest request = new WashStationRequest("X", "Y", 0.0, 0.0, null);
        when(userRepository.findByEmail("ghost@test.com")).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () ->
                washStationService.createStation(request, "ghost@test.com"));
    }

    @Test
    void shouldReturnFilteredStationsByName() {
        User owner = new User();
        owner.setId(1L);

        WashStation a = buildSavedStation(1L, "Carwash Express", owner);
        WashStation b = buildSavedStation(2L, "Spalatorie Lux", owner);

        when(washStationRepository.findAll()).thenReturn(List.of(a, b));
        when(serviceRepository.findByWashStationId(any())).thenReturn(Collections.emptyList());
        when(promotionRepository.findActiveByStationId(any(), any(LocalDate.class))).thenReturn(Collections.emptyList());

        List<WashStationResponse> result = washStationService.getAllStations("express");

        assertEquals(1, result.size());
        assertEquals("Carwash Express", result.get(0).getName());
    }
}

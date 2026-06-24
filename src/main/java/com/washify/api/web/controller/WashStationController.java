package com.washify.api.web.controller;

import com.washify.api.core.dto.*;
import com.washify.api.core.service.WashStationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class WashStationController {

    private final WashStationService washStationService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<WashStationResponse> createStation(
            @RequestBody WashStationRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(washStationService.createStation(request, authentication.getName()));
    }

    // Public: all stations with their services
    @GetMapping
    public ResponseEntity<List<WashStationResponse>> getAllStations(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(washStationService.getAllStations(search));
    }

    // Owner: only my stations
    @GetMapping("/mine")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<List<WashStationResponse>> getMyStations(Authentication authentication) {
        return ResponseEntity.ok(washStationService.getStationsForOwner(authentication.getName()));
    }

    @PostMapping("/{stationId}/services")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<ServiceResponse> addServiceToStation(
            @PathVariable Long stationId,
            @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(washStationService.addServiceToStation(stationId, request));
    }

    @GetMapping("/{stationId}/services")
    public ResponseEntity<List<ServiceResponse>> getStationServices(@PathVariable Long stationId) {
        return ResponseEntity.ok(washStationService.getServicesByStation(stationId));
    }

    @GetMapping("/{stationId}/slots")
    public ResponseEntity<List<TimeSlotAvailability>> getAvailableSlots(
            @PathVariable Long stationId,
            @RequestParam String date,
            @RequestParam Long serviceId) {
        return ResponseEntity.ok(washStationService.getAvailableSlots(stationId, date, serviceId));
    }

    @PutMapping("/{stationId}/services/{serviceId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<ServiceResponse> updateService(
            @PathVariable Long stationId,
            @PathVariable Long serviceId,
            @RequestBody ServiceUpdateRequest request) {
        return ResponseEntity.ok(washStationService.updateService(stationId, serviceId, request));
    }

    @PostMapping("/{stationId}/promotions")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<PromotionResponse> addPromotion(
            @PathVariable Long stationId,
            @RequestBody PromotionRequest request) {
        return ResponseEntity.ok(washStationService.addPromotion(stationId, request));
    }

    @GetMapping("/{stationId}/promotions")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<List<PromotionResponse>> getPromotions(@PathVariable Long stationId) {
        return ResponseEntity.ok(washStationService.getStationPromotions(stationId));
    }

    @DeleteMapping("/{stationId}/promotions/{promoId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('OWNER')")
    public ResponseEntity<Void> deletePromotion(
            @PathVariable Long stationId,
            @PathVariable Long promoId) {
        washStationService.deletePromotion(stationId, promoId);
        return ResponseEntity.noContent().build();
    }
}

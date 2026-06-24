package com.washify.api.core.service;

import com.washify.api.core.domain.Promotion;
import com.washify.api.core.domain.ServiceEntity;
import com.washify.api.core.domain.User;
import com.washify.api.core.domain.WashStation;
import com.washify.api.core.dto.*;
import com.washify.api.infrastructure.repository.BookingRepository;
import com.washify.api.infrastructure.repository.PromotionRepository;
import com.washify.api.infrastructure.repository.ServiceRepository;
import com.washify.api.infrastructure.repository.UserRepository;
import com.washify.api.infrastructure.repository.WashStationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WashStationService {

    private final WashStationRepository washStationRepository;
    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final BookingRepository bookingRepository;
    private final PromotionRepository promotionRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Transactional
    public WashStationResponse createStation(WashStationRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        WashStation station = new WashStation();
        station.setName(request.name());
        station.setAddress(request.address());
        station.setOwner(owner);

        if (request.latitude() != null && request.longitude() != null) {
            Point location = geometryFactory.createPoint(new Coordinate(request.longitude(), request.latitude()));
            station.setLocation(location);
        }

        WashStation saved = washStationRepository.save(station);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<WashStationResponse> getAllStations(String search) {
        List<WashStation> stations = washStationRepository.findAll();
        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            stations = stations.stream()
                    .filter(s -> s.getName().toLowerCase().contains(q)
                            || (s.getAddress() != null && s.getAddress().toLowerCase().contains(q)))
                    .toList();
        }
        return stations.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<WashStationResponse> getStationsForOwner(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> role.getName().name().equals("ROLE_ADMIN"));

        List<WashStation> stations = isAdmin
                ? washStationRepository.findAll()
                : washStationRepository.findByOwnerId(user.getId());

        return stations.stream().map(this::toResponse).toList();
    }

    @Transactional
    public ServiceResponse addServiceToStation(Long stationId, ServiceRequest request) {
        WashStation station = washStationRepository.findById(stationId)
                .orElseThrow(() -> new RuntimeException("Station not found: " + stationId));

        ServiceEntity entity = new ServiceEntity();
        entity.setName(request.name());
        entity.setDescription(request.description());
        entity.setPrice(request.price());
        entity.setDurationMinutes(request.durationMinutes());
        entity.setWashStation(station);

        ServiceEntity saved = serviceRepository.save(entity);
        return toServiceResponse(saved, stationId);
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> getServicesByStation(Long stationId) {
        return serviceRepository.findByWashStationId(stationId).stream()
                .map(s -> toServiceResponse(s, stationId))
                .toList();
    }

    @Transactional
    public ServiceResponse updateService(Long stationId, Long serviceId, ServiceUpdateRequest request) {
        ServiceEntity svc = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service not found"));
        if (!svc.getWashStation().getId().equals(stationId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Service does not belong to station");
        }
        if (request.name() != null && !request.name().isBlank()) svc.setName(request.name());
        if (request.description() != null) svc.setDescription(request.description());
        if (request.price() != null) svc.setPrice(request.price());
        if (request.durationMinutes() != null) svc.setDurationMinutes(request.durationMinutes());
        return toServiceResponse(serviceRepository.save(svc), stationId);
    }

    @Transactional
    public PromotionResponse addPromotion(Long stationId, PromotionRequest request) {
        WashStation station = washStationRepository.findById(stationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Station not found"));
        Promotion promo = Promotion.builder()
                .station(station)
                .title(request.title())
                .discountPercent(request.discountPercent())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .build();
        return toPromotionResponse(promotionRepository.save(promo));
    }

    @Transactional(readOnly = true)
    public List<PromotionResponse> getStationPromotions(Long stationId) {
        return promotionRepository.findByStationId(stationId).stream()
                .map(this::toPromotionResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deletePromotion(Long stationId, Long promoId) {
        Promotion promo = promotionRepository.findById(promoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Promotion not found"));
        if (!promo.getStation().getId().equals(stationId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Promotion does not belong to station");
        }
        promotionRepository.delete(promo);
    }

    @Transactional(readOnly = true)
    public List<TimeSlotAvailability> getAvailableSlots(Long stationId, String date, Long serviceId) {
        ServiceEntity service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found: " + serviceId));

        LocalDate localDate = LocalDate.parse(date);
        int durationMinutes = service.getDurationMinutes();

        LocalTime workStart = LocalTime.of(10, 0);
        LocalTime workEnd = LocalTime.of(18, 0);

        List<TimeSlotAvailability> result = new ArrayList<>();
        LocalTime slot = workStart;

        while (!slot.plusMinutes(durationMinutes).isAfter(workEnd)) {
            LocalDateTime slotStart = LocalDateTime.of(localDate, slot);
            // Check only this 30-min window: blocked = there's already a booking "in progress" at this slot.
            // Using fixed 30-min window prevents long-duration services from cascading into adjacent slots.
            LocalDateTime slotCheckEnd = slotStart.plusMinutes(30);

            boolean available = bookingRepository.findOverlappingBookings(stationId, slotStart, slotCheckEnd).isEmpty();
            result.add(new TimeSlotAvailability(
                    String.format("%02d:%02d", slot.getHour(), slot.getMinute()),
                    available
            ));

            slot = slot.plusMinutes(30);
        }

        return result;
    }

    private WashStationResponse toResponse(WashStation station) {
        List<ServiceResponse> services = serviceRepository.findByWashStationId(station.getId())
                .stream()
                .map(s -> toServiceResponse(s, station.getId()))
                .toList();

        List<PromotionResponse> activePromos = promotionRepository
                .findActiveByStationId(station.getId(), LocalDate.now())
                .stream()
                .map(this::toPromotionResponse)
                .toList();

        return WashStationResponse.builder()
                .id(station.getId())
                .name(station.getName())
                .address(station.getAddress())
                .latitude(station.getLocation() != null ? station.getLocation().getY() : null)
                .longitude(station.getLocation() != null ? station.getLocation().getX() : null)
                .services(services)
                .activePromotions(activePromos)
                .build();
    }

    private ServiceResponse toServiceResponse(ServiceEntity s, Long stationId) {
        return ServiceResponse.builder()
                .id(s.getId())
                .stationId(stationId)
                .name(s.getName())
                .description(s.getDescription())
                .price(s.getPrice())
                .durationMinutes(s.getDurationMinutes())
                .build();
    }

    private PromotionResponse toPromotionResponse(Promotion p) {
        boolean active = !LocalDate.now().isBefore(p.getStartDate()) && !LocalDate.now().isAfter(p.getEndDate());
        return new PromotionResponse(
                p.getId(),
                p.getStation().getId(),
                p.getTitle(),
                p.getDiscountPercent(),
                p.getStartDate(),
                p.getEndDate(),
                active
        );
    }
}

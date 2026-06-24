package com.washify.api.core.service;

import com.washify.api.core.domain.Booking;
import com.washify.api.core.domain.BookingStatus;
import com.washify.api.core.domain.ServiceEntity;
import com.washify.api.core.domain.User;
import com.washify.api.core.dto.BookingRequest;
import com.washify.api.core.dto.BookingResponse;
import com.washify.api.core.dto.UserStatsResponse;
import com.washify.api.infrastructure.repository.BookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.washify.api.infrastructure.repository.ServiceRepository;
import com.washify.api.infrastructure.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;

    @Transactional
    public BookingResponse createBooking(String email, BookingRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        ServiceEntity service = serviceRepository.findById(request.serviceId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service not found"));

        LocalDateTime start = request.startTime();
        LocalDateTime end = start.plusMinutes(service.getDurationMinutes());

        List<Booking> overlaps = bookingRepository.findOverlappingBookings(
                service.getWashStation().getId(), start, end);

        if (!overlaps.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Intervalul orar " + start.toLocalTime() + " - " + end.toLocalTime() + " este deja ocupat.");
        }

        Booking saved = bookingRepository.save(Booking.builder()
                .customer(user)
                .service(service)
                .startTime(start)
                .endTime(end)
                .status(BookingStatus.PENDING)
                .totalPrice(service.getPrice())
                .build());

        return toResponse(saved);
    }

    @Transactional
    public List<BookingResponse> getUserBookings(String email) {
        autoCompletePastBookings(email);
        return bookingRepository.findByCustomerEmail(email).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UserStatsResponse getUserStats(String email) {
        autoCompletePastBookings(email);
        List<Booking> all = bookingRepository.findByCustomerEmail(email);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfWeek = now.minusDays(now.getDayOfWeek().getValue() - 1L)
                .withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime startOfMonth = now.withDayOfMonth(1)
                .withHour(0).withMinute(0).withSecond(0).withNano(0);

        double totalSpent = sumActive(all, null, null);
        double spentThisMonth = sumActive(all, startOfMonth, null);
        double spentThisWeek = sumActive(all, startOfWeek, null);

        long bookingsThisMonth = all.stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .filter(b -> b.getStartTime().isAfter(startOfMonth)).count();
        long bookingsThisWeek = all.stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .filter(b -> b.getStartTime().isAfter(startOfWeek)).count();

        long activeCount = all.stream().filter(b -> b.getStatus() != BookingStatus.CANCELLED).count();
        double avg = activeCount == 0 ? 0.0 : totalSpent / activeCount;

        // Last 6 months breakdown
        Map<String, Double> spentByMonth = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime mStart = now.minusMonths(i).withDayOfMonth(1)
                    .withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime mEnd = mStart.plusMonths(1);
            String key = mStart.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                    + " " + mStart.getYear();
            spentByMonth.put(key, sumActive(all, mStart, mEnd));
        }

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (BookingStatus s : BookingStatus.values()) {
            byStatus.put(s.name(), all.stream().filter(b -> b.getStatus() == s).count());
        }

        return UserStatsResponse.builder()
                .totalSpent(totalSpent)
                .totalBookings((long) all.size())
                .spentThisMonth(spentThisMonth)
                .bookingsThisMonth(bookingsThisMonth)
                .spentThisWeek(spentThisWeek)
                .bookingsThisWeek(bookingsThisWeek)
                .averagePerBooking(avg)
                .spentByMonth(spentByMonth)
                .bookingsByStatus(byStatus)
                .build();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        return bookingRepository.findAll().stream()
                .filter(b -> b.getService().getWashStation().getOwner().getId().equals(owner.getId()))
                .sorted((a, b2) -> b2.getStartTime().compareTo(a.getStartTime()))
                .map(b -> {
                    BookingResponse r = toResponse(b);
                    r.setCustomerName(b.getCustomer().getFirstName() + " " + b.getCustomer().getLastName());
                    r.setCustomerEmail(b.getCustomer().getEmail());
                    return r;
                })
                .toList();
    }

    private void autoCompletePastBookings(String email) {
        LocalDateTime now = LocalDateTime.now();
        bookingRepository.findByCustomerEmail(email).stream()
                .filter(b -> b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.CONFIRMED)
                .filter(b -> b.getEndTime() != null && b.getEndTime().isBefore(now))
                .forEach(b -> {
                    b.setStatus(BookingStatus.COMPLETED);
                    bookingRepository.save(b);
                });
    }

    private double sumActive(List<Booking> bookings, LocalDateTime from, LocalDateTime to) {
        return bookings.stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .filter(b -> from == null || !b.getStartTime().isBefore(from))
                .filter(b -> to == null || b.getStartTime().isBefore(to))
                .mapToDouble(b -> b.getTotalPrice() != null ? b.getTotalPrice() : 0.0)
                .sum();
    }

    private BookingResponse toResponse(Booking b) {
        ServiceEntity svc = b.getService();
        return BookingResponse.builder()
                .id(b.getId())
                .stationId(svc.getWashStation().getId())
                .stationName(svc.getWashStation().getName())
                .stationAddress(svc.getWashStation().getAddress())
                .serviceId(svc.getId())
                .serviceName(svc.getName())
                .price(b.getTotalPrice())
                .durationMinutes(svc.getDurationMinutes())
                .startTime(b.getStartTime())
                .endTime(b.getEndTime())
                .status(b.getStatus().name())
                .createdAt(b.getCreatedAt())
                .build();
    }
}

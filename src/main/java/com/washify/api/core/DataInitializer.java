package com.washify.api.core;

import com.washify.api.core.domain.*;
import com.washify.api.infrastructure.repository.*;
import lombok.RequiredArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final WashStationRepository washStationRepository;
    private final ServiceRepository serviceRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder passwordEncoder;

    private final GeometryFactory geo = new GeometryFactory(new PrecisionModel(), 4326);

    @Override
    @Transactional
    public void run(String... args) {
        seedRoles();
        User owner = seedOwner();
        User customer = seedCustomer();
        WashStation station1 = seedStation1(owner);
        WashStation station2 = seedStation2(owner);
        seedBookings(customer, station1, station2);
    }

    private void seedRoles() {
        for (RoleType type : RoleType.values()) {
            if (roleRepository.findByName(type).isEmpty()) {
                Role role = new Role();
                role.setName(type);
                roleRepository.save(role);
            }
        }
    }

    private User seedOwner() {
        String email = "owner@washify.ro";
        return userRepository.findByEmail(email).orElseGet(() -> {
            Role ownerRole = roleRepository.findByName(RoleType.ROLE_OWNER).orElseThrow();
            User u = new User();
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode("owner123"));
            u.setFirstName("Andrei");
            u.setLastName("Ionescu");
            u.setPhoneNumber("0721000001");
            u.getRoles().add(ownerRole);
            return userRepository.save(u);
        });
    }

    private User seedCustomer() {
        String email = "george468@gmail.com";
        return userRepository.findByEmail(email).orElseGet(() -> {
            Role userRole = roleRepository.findByName(RoleType.ROLE_USER).orElseThrow();
            User u = new User();
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode("123456"));
            u.setFirstName("George");
            u.setLastName("Ilie");
            u.setPhoneNumber("0722000002");
            u.getRoles().add(userRole);
            return userRepository.save(u);
        });
    }

    private WashStation seedStation1(User owner) {
        return washStationRepository.findByOwnerId(owner.getId()).stream()
                .filter(s -> s.getName().equals("AutoWash Premium"))
                .findFirst()
                .orElseGet(() -> {
                    WashStation s = new WashStation();
                    s.setName("AutoWash Premium");
                    s.setAddress("Str. Victoriei 12, București");
                    s.setOwner(owner);
                    s.setLocation(geo.createPoint(new Coordinate(26.1025, 44.4268)));
                    WashStation saved = washStationRepository.save(s);

                    addService(saved, "Spălare exterior", "Spălare caroserie cu spumă activă și clătire", 50.0, 30);
                    addService(saved, "Spălare interior + exterior", "Curățare completă, aspirare, ștergere bord", 100.0, 60);
                    addService(saved, "Detailing complet", "Polish, ceruire, detailing interior premium", 250.0, 180);

                    return saved;
                });
    }

    private WashStation seedStation2(User owner) {
        return washStationRepository.findByOwnerId(owner.getId()).stream()
                .filter(s -> s.getName().equals("Wash & Go Express"))
                .findFirst()
                .orElseGet(() -> {
                    WashStation s = new WashStation();
                    s.setName("Wash & Go Express");
                    s.setAddress("Calea Dorobanților 45, București");
                    s.setOwner(owner);
                    s.setLocation(geo.createPoint(new Coordinate(26.0922, 44.4668)));
                    WashStation saved = washStationRepository.save(s);

                    addService(saved, "Spălare rapidă", "Spălare exterioară automată", 30.0, 20);
                    addService(saved, "Curățare tapițerie", "Curățare chimică tapițerie + covoare", 120.0, 90);
                    addService(saved, "Ceruire & polish", "Protecție ceară carnauba + lustruit", 150.0, 120);

                    return saved;
                });
    }

    private void addService(WashStation station, String name, String desc, Double price, int minutes) {
        boolean exists = serviceRepository.findByWashStationId(station.getId())
                .stream().anyMatch(sv -> sv.getName().equals(name));
        if (!exists) {
            ServiceEntity svc = new ServiceEntity();
            svc.setName(name);
            svc.setDescription(desc);
            svc.setPrice(price);
            svc.setDurationMinutes(minutes);
            svc.setWashStation(station);
            serviceRepository.save(svc);
        }
    }

    private void seedBookings(User customer, WashStation s1, WashStation s2) {
        boolean hasBookings = !bookingRepository.findByCustomerEmail(customer.getEmail()).isEmpty();
        if (hasBookings) return;

        List<ServiceEntity> s1Services = serviceRepository.findByWashStationId(s1.getId());
        List<ServiceEntity> s2Services = serviceRepository.findByWashStationId(s2.getId());

        if (s1Services.isEmpty() || s2Services.isEmpty()) return;

        LocalDateTime now = LocalDateTime.now();

        // 3 months ago - COMPLETED
        createBooking(customer, s1Services.get(0), now.minusMonths(3), BookingStatus.COMPLETED);
        // 2 months ago - COMPLETED
        createBooking(customer, s1Services.get(1), now.minusMonths(2), BookingStatus.COMPLETED);
        // 1 month ago - COMPLETED
        createBooking(customer, s2Services.get(1), now.minusMonths(1), BookingStatus.COMPLETED);
        // Last week - COMPLETED
        createBooking(customer, s2Services.get(2), now.minusDays(7), BookingStatus.COMPLETED);
        // Tomorrow - PENDING
        createBooking(customer, s1Services.get(0), now.plusDays(1).withHour(10).withMinute(0), BookingStatus.PENDING);
    }

    private void createBooking(User customer, ServiceEntity svc, LocalDateTime start, BookingStatus status) {
        Booking b = new Booking();
        b.setCustomer(customer);
        b.setService(svc);
        b.setStartTime(start);
        b.setEndTime(start.plusMinutes(svc.getDurationMinutes()));
        b.setStatus(status);
        b.setTotalPrice(svc.getPrice());
        bookingRepository.save(b);
    }
}

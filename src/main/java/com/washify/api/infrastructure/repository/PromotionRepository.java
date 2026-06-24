package com.washify.api.infrastructure.repository;

import com.washify.api.core.domain.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Long> {

    List<Promotion> findByStationId(Long stationId);

    @Query("SELECT p FROM Promotion p WHERE p.station.id = :stationId AND p.startDate <= :today AND p.endDate >= :today")
    List<Promotion> findActiveByStationId(@Param("stationId") Long stationId, @Param("today") LocalDate today);
}

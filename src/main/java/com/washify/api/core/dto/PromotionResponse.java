package com.washify.api.core.dto;

import java.time.LocalDate;

public record PromotionResponse(
        Long id,
        Long stationId,
        String title,
        Integer discountPercent,
        LocalDate startDate,
        LocalDate endDate,
        boolean active
) {}

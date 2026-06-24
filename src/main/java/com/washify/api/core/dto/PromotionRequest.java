package com.washify.api.core.dto;

import java.time.LocalDate;

public record PromotionRequest(String title, Integer discountPercent, LocalDate startDate, LocalDate endDate) {}

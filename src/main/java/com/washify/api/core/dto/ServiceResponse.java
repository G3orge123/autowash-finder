package com.washify.api.core.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ServiceResponse {
    private Long id;
    private Long stationId;
    private String name;
    private String description;
    private Double price;
    private Integer durationMinutes;
}

package com.washify.api.core.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class WashStationResponse {
    private Long id;
    private String name;
    private String address;
    private Double latitude;
    private Double longitude;
    private List<ServiceResponse> services;
    private List<PromotionResponse> activePromotions;
}

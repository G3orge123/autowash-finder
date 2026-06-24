package com.washify.api.core.dto;

public record ServiceUpdateRequest(String name, String description, Double price, Integer durationMinutes) {}

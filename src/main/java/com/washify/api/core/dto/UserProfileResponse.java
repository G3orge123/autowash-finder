package com.washify.api.core.dto;

import java.util.List;

public record UserProfileResponse(
        String email,
        String firstName,
        String lastName,
        String phoneNumber,
        List<String> roles
) {}

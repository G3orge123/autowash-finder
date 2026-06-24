package com.washify.api.core.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserStatsResponse {
    private Double totalSpent;
    private Long totalBookings;
    private Double spentThisMonth;
    private Long bookingsThisMonth;
    private Double spentThisWeek;
    private Long bookingsThisWeek;
    private Double averagePerBooking;
    private Map<String, Double> spentByMonth;
    private Map<String, Long> bookingsByStatus;
}

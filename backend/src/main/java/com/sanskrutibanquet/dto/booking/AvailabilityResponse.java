package com.sanskrutibanquet.dto.booking;

import java.time.LocalDate;

public record AvailabilityResponse(
        LocalDate date,
        boolean available,
        String message
) {
}

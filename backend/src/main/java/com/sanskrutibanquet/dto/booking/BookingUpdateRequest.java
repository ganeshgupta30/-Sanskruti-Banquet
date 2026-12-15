package com.sanskrutibanquet.dto.booking;

import com.sanskrutibanquet.entity.enums.BookingStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record BookingUpdateRequest(
        @Size(max = 80)
        String eventType,

        LocalDate preferredDate,

        @Min(value = 20, message = "Minimum guest count is 20")
        @Max(value = 1000, message = "Maximum guest count is 1000")
        Integer guests,

        @Size(max = 120)
        String selectedPackage,

        Long packageId,

        @Size(max = 1000)
        String requirements,

        BookingStatus status,

        @Size(max = 1000)
        String adminNotes
) {
}

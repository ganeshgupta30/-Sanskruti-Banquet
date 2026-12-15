package com.sanskrutibanquet.dto.booking;

import com.sanskrutibanquet.entity.enums.BookingStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookingStatusUpdateRequest(
        @NotNull(message = "Status is required")
        BookingStatus status,

        @Size(max = 1000)
        String adminNotes
) {
}

package com.sanskrutibanquet.dto.appointment;

import com.sanskrutibanquet.entity.enums.AppointmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AppointmentStatusUpdateRequest(
        @NotNull(message = "Status is required")
        AppointmentStatus status,

        @Size(max = 1000)
        String adminNotes
) {
}

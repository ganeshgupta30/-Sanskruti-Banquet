package com.sanskrutibanquet.dto.appointment;

import com.sanskrutibanquet.entity.enums.AppointmentStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentUpdateRequest(
        LocalDate visitDate,
        LocalTime visitTime,

        @Min(1)
        @Max(15)
        Integer visitors,

        @Size(max = 1000)
        String message,

        AppointmentStatus status,

        @Size(max = 1000)
        String adminNotes
) {
}

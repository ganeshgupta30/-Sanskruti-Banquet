package com.sanskrutibanquet.dto.appointment;

import com.sanskrutibanquet.entity.enums.AppointmentStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentResponse(
        Long id,
        String referenceCode,
        String visitorName,
        String visitorPhone,
        LocalDate visitDate,
        LocalTime visitTime,
        Integer visitors,
        String message,
        AppointmentStatus status,
        String adminNotes,
        Instant createdAt,
        Instant updatedAt
) {
}

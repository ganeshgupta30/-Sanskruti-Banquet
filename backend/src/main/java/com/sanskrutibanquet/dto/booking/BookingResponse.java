package com.sanskrutibanquet.dto.booking;

import com.sanskrutibanquet.entity.enums.BookingStatus;

import java.time.Instant;
import java.time.LocalDate;

public record BookingResponse(
        Long id,
        String referenceCode,
        String customerName,
        String mobile,
        String email,
        String eventType,
        LocalDate preferredDate,
        Integer guests,
        String selectedPackage,
        Long packageId,
        String requirements,
        BookingStatus status,
        String adminNotes,
        Instant createdAt,
        Instant updatedAt
) {
}

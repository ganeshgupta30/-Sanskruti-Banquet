package com.sanskrutibanquet.dto.contact;

import com.sanskrutibanquet.entity.enums.EnquiryStatus;

import java.time.Instant;

public record ContactResponse(
        Long id,
        String name,
        String phone,
        String email,
        String subject,
        String message,
        EnquiryStatus status,
        String adminNotes,
        Instant createdAt,
        Instant updatedAt
) {
}

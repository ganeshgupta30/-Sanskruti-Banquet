package com.sanskrutibanquet.dto.contact;

import com.sanskrutibanquet.entity.enums.EnquiryStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContactUpdateRequest(
        @NotNull(message = "Status is required")
        EnquiryStatus status,

        @Size(max = 1000)
        String adminNotes
) {
}

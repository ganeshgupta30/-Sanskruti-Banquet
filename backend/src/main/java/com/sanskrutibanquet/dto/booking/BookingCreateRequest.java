package com.sanskrutibanquet.dto.booking;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record BookingCreateRequest(
        @NotBlank(message = "Customer name is required")
        @Size(min = 2, max = 120, message = "Customer name must be between 2 and 120 characters")
        String customerName,

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^(\\+?91)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        String mobile,

        @NotBlank(message = "Email address is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 120)
        String email,

        @NotBlank(message = "Event type is required")
        @Size(max = 80)
        String eventType,

        @NotNull(message = "Preferred date is required")
        @FutureOrPresent(message = "Preferred date cannot be in the past")
        LocalDate preferredDate,

        @NotNull(message = "Guest count is required")
        @Min(value = 20, message = "Minimum guest count is 20")
        @Max(value = 1000, message = "Maximum guest count is 1000")
        Integer guests,

        @NotBlank(message = "Package selection is required")
        @Size(max = 120)
        String selectedPackage,

        Long packageId,

        @Size(max = 1000, message = "Requirements cannot exceed 1000 characters")
        String requirements
) {
}

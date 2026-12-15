package com.sanskrutibanquet.dto.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentCreateRequest(
        @NotBlank(message = "Visitor name is required")
        @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters")
        String visitorName,

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^(\\+?91)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        String visitorPhone,

        @NotNull(message = "Preferred visit date is required")
        @FutureOrPresent(message = "Visit date cannot be in the past")
        LocalDate visitDate,

        @NotNull(message = "Preferred visit time is required")
        LocalTime visitTime,

        @NotNull(message = "Number of visitors is required")
        @Min(value = 1, message = "At least 1 visitor is required")
        @Max(value = 15, message = "Maximum 15 visitors per walkthrough")
        Integer visitors,

        @Size(max = 1000, message = "Message cannot exceed 1000 characters")
        String message
) {
}

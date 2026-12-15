package com.sanskrutibanquet.dto.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactCreateRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 120)
        String name,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^(\\+?91)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        String phone,

        @Email(message = "Enter a valid email address")
        @Size(max = 120)
        String email,

        @NotBlank(message = "Subject is required")
        @Size(min = 2, max = 150)
        String subject,

        @NotBlank(message = "Message is required")
        @Size(min = 5, max = 2000)
        String message
) {
}

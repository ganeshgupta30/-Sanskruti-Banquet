package com.sanskrutibanquet.dto.auth;

public record AdminProfileResponse(
        Long id,
        String username,
        String email,
        String fullName,
        String role
) {
}

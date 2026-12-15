package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.auth.AdminProfileResponse;
import com.sanskrutibanquet.dto.auth.LoginRequest;
import com.sanskrutibanquet.dto.auth.LoginResponse;
import com.sanskrutibanquet.entity.AdminUser;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.AdminUserRepository;
import com.sanskrutibanquet.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final AdminUserRepository adminUserRepository;
    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            AdminUserRepository adminUserRepository,
            JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.adminUserRepository = adminUserRepository;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username().trim(), request.password())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        AdminUser admin = adminUserRepository.findByUsernameIgnoreCase(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("AdminUser", userDetails.getUsername()));

        String token = jwtService.generateToken(
                userDetails,
                Map.of("role", admin.getRole().name(), "fullName", admin.getFullName())
        );

        return new LoginResponse(
                token,
                "Bearer",
                jwtService.getExpirationMs(),
                admin.getUsername(),
                admin.getRole().name()
        );
    }

    @Transactional(readOnly = true)
    public AdminProfileResponse getProfile(String username) {
        AdminUser admin = adminUserRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("AdminUser", username));

        return new AdminProfileResponse(
                admin.getId(),
                admin.getUsername(),
                admin.getEmail(),
                admin.getFullName(),
                admin.getRole().name()
        );
    }
}

package com.sanskrutibanquet.controller;

import com.sanskrutibanquet.dto.ApiResponse;
import com.sanskrutibanquet.dto.pkg.PackageRequest;
import com.sanskrutibanquet.dto.pkg.PackageResponse;
import com.sanskrutibanquet.service.PackageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/packages")
public class PackageController {

    private final PackageService packageService;

    public PackageController(PackageService packageService) {
        this.packageService = packageService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PackageResponse>>> listPublic() {
        return ResponseEntity.ok(ApiResponse.ok(packageService.getPublicPackages()));
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<PackageResponse>>> listAdmin() {
        return ResponseEntity.ok(ApiResponse.ok(packageService.getAllPackagesAdmin()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PackageResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(packageService.getPackageById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PackageResponse>> create(@Valid @RequestBody PackageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Package created", packageService.createPackage(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PackageResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody PackageRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Package updated", packageService.updatePackage(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        packageService.deletePackage(id);
        return ResponseEntity.ok(ApiResponse.ok("Package deleted", null));
    }
}

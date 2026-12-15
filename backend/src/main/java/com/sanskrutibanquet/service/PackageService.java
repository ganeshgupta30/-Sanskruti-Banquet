package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.pkg.PackageRequest;
import com.sanskrutibanquet.dto.pkg.PackageResponse;
import com.sanskrutibanquet.entity.BanquetPackage;
import com.sanskrutibanquet.exception.DuplicateResourceException;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.BanquetPackageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PackageService {

    private final BanquetPackageRepository packageRepository;

    public PackageService(BanquetPackageRepository packageRepository) {
        this.packageRepository = packageRepository;
    }

    @Transactional(readOnly = true)
    public List<PackageResponse> getPublicPackages() {
        return packageRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PackageResponse> getAllPackagesAdmin() {
        return packageRepository.findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PackageResponse getPackageById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public PackageResponse createPackage(PackageRequest request) {
        String name = request.name().trim();
        if (packageRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Package already exists: " + name);
        }
        BanquetPackage pkg = new BanquetPackage();
        applyFields(pkg, request);
        return toResponse(packageRepository.save(pkg));
    }

    @Transactional
    public PackageResponse updatePackage(Long id, PackageRequest request) {
        BanquetPackage pkg = findOrThrow(id);
        String name = request.name().trim();
        if (!pkg.getName().equalsIgnoreCase(name) && packageRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Package already exists: " + name);
        }
        applyFields(pkg, request);
        return toResponse(packageRepository.save(pkg));
    }

    @Transactional
    public void deletePackage(Long id) {
        packageRepository.delete(findOrThrow(id));
    }

    private void applyFields(BanquetPackage pkg, PackageRequest request) {
        pkg.setName(request.name().trim());
        pkg.setPricePerPlateLabel(request.pricePerPlateLabel().trim());
        pkg.setBasePricePerPlate(request.basePricePerPlate());
        pkg.setGuestsRange(request.guestsRange().trim());
        if (request.featured() != null) {
            pkg.setFeatured(request.featured());
        }
        if (request.active() != null) {
            pkg.setActive(request.active());
        }
        if (request.displayOrder() != null) {
            pkg.setDisplayOrder(request.displayOrder());
        }
        pkg.setInclusions(request.inclusions().stream().map(String::trim).toList());
    }

    private BanquetPackage findOrThrow(Long id) {
        return packageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BanquetPackage", id));
    }

    private PackageResponse toResponse(BanquetPackage pkg) {
        return new PackageResponse(
                pkg.getId(),
                pkg.getName(),
                pkg.getPricePerPlateLabel(),
                pkg.getBasePricePerPlate(),
                pkg.getGuestsRange(),
                pkg.isFeatured(),
                pkg.isActive(),
                pkg.getDisplayOrder(),
                List.copyOf(pkg.getInclusions())
        );
    }
}

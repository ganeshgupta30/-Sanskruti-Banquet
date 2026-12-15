package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.BanquetPackage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BanquetPackageRepository extends JpaRepository<BanquetPackage, Long> {
    List<BanquetPackage> findByActiveTrueOrderByDisplayOrderAscIdAsc();
    List<BanquetPackage> findAllByOrderByDisplayOrderAscIdAsc();
    Optional<BanquetPackage> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}

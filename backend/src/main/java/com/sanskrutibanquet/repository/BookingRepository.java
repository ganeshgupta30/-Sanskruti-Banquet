package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.Booking;
import com.sanskrutibanquet.entity.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByStatus(BookingStatus status, Pageable pageable);
    Optional<Booking> findByReferenceCode(String referenceCode);
    boolean existsByPreferredDateAndStatus(LocalDate preferredDate, BookingStatus status);
}

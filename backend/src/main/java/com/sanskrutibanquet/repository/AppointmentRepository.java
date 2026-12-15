package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.Appointment;
import com.sanskrutibanquet.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    Page<Appointment> findByStatus(AppointmentStatus status, Pageable pageable);
    Optional<Appointment> findByReferenceCode(String referenceCode);
}

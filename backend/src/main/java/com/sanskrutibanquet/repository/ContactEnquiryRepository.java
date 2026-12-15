package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.ContactEnquiry;
import com.sanskrutibanquet.entity.enums.EnquiryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactEnquiryRepository extends JpaRepository<ContactEnquiry, Long> {
    Page<ContactEnquiry> findByStatus(EnquiryStatus status, Pageable pageable);
}

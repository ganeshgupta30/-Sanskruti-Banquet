package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.PagedResponse;
import com.sanskrutibanquet.dto.booking.AvailabilityResponse;
import com.sanskrutibanquet.dto.booking.BookingCreateRequest;
import com.sanskrutibanquet.dto.booking.BookingResponse;
import com.sanskrutibanquet.dto.booking.BookingStatusUpdateRequest;
import com.sanskrutibanquet.dto.booking.BookingUpdateRequest;
import com.sanskrutibanquet.entity.BanquetPackage;
import com.sanskrutibanquet.entity.Booking;
import com.sanskrutibanquet.entity.enums.BookingStatus;
import com.sanskrutibanquet.exception.BadRequestException;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.BanquetPackageRepository;
import com.sanskrutibanquet.repository.BookingRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BanquetPackageRepository packageRepository;

    public BookingService(BookingRepository bookingRepository, BanquetPackageRepository packageRepository) {
        this.bookingRepository = bookingRepository;
        this.packageRepository = packageRepository;
    }

    @Transactional
    public BookingResponse createBooking(BookingCreateRequest request) {
        Booking booking = new Booking();
        booking.setReferenceCode(ReferenceCodeGenerator.generate("SB-BK"));
        booking.setCustomerName(request.customerName().trim());
        booking.setMobile(request.mobile().trim());
        booking.setEmail(request.email().trim().toLowerCase());
        booking.setEventType(request.eventType().trim());
        booking.setPreferredDate(request.preferredDate());
        booking.setGuests(request.guests());
        booking.setSelectedPackage(request.selectedPackage().trim());
        booking.setRequirements(request.requirements() != null ? request.requirements().trim() : null);
        booking.setStatus(BookingStatus.PENDING);

        if (request.packageId() != null) {
            BanquetPackage pkg = packageRepository.findById(request.packageId())
                    .orElseThrow(() -> new ResourceNotFoundException("BanquetPackage", request.packageId()));
            booking.setBanquetPackage(pkg);
            booking.setSelectedPackage(pkg.getName());
        } else {
            packageRepository.findByNameIgnoreCase(request.selectedPackage().trim())
                    .ifPresent(booking::setBanquetPackage);
        }

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse checkDateAvailability(LocalDate date) {
        if (date.isBefore(LocalDate.now())) {
            return new AvailabilityResponse(date, false, "Please choose an upcoming date.");
        }
        boolean booked = bookingRepository.existsByPreferredDateAndStatus(date, BookingStatus.CONFIRMED);
        if (booked) {
            return new AvailabilityResponse(
                    date,
                    false,
                    "This date already has a confirmed booking. Please try another date or call +91 98200 38072."
            );
        }
        return new AvailabilityResponse(date, true, "Date is currently open for booking enquiries.");
    }

    @Transactional(readOnly = true)
    public PagedResponse<BookingResponse> getAllBookings(BookingStatus status, Pageable pageable) {
        Page<Booking> page = (status != null)
                ? bookingRepository.findByStatus(status, pageable)
                : bookingRepository.findAll(pageable);
        return PagedResponse.from(page.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public BookingResponse updateBooking(Long id, BookingUpdateRequest request) {
        Booking booking = findOrThrow(id);

        if (request.eventType() != null && !request.eventType().isBlank()) {
            booking.setEventType(request.eventType().trim());
        }
        if (request.preferredDate() != null) {
            booking.setPreferredDate(request.preferredDate());
        }
        if (request.guests() != null) {
            booking.setGuests(request.guests());
        }
        if (request.packageId() != null) {
            BanquetPackage pkg = packageRepository.findById(request.packageId())
                    .orElseThrow(() -> new ResourceNotFoundException("BanquetPackage", request.packageId()));
            booking.setBanquetPackage(pkg);
            booking.setSelectedPackage(pkg.getName());
        } else if (request.selectedPackage() != null && !request.selectedPackage().isBlank()) {
            booking.setSelectedPackage(request.selectedPackage().trim());
        }
        if (request.requirements() != null) {
            booking.setRequirements(request.requirements().trim());
        }
        if (request.status() != null) {
            validateConfirmationAvailability(booking, request.status());
            booking.setStatus(request.status());
        }
        if (request.adminNotes() != null) {
            booking.setAdminNotes(request.adminNotes().trim());
        }

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long id, BookingStatusUpdateRequest request) {
        Booking booking = findOrThrow(id);
        validateConfirmationAvailability(booking, request.status());
        booking.setStatus(request.status());
        if (request.adminNotes() != null) {
            booking.setAdminNotes(request.adminNotes().trim());
        }
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public void deleteBooking(Long id) {
        Booking booking = findOrThrow(id);
        bookingRepository.delete(booking);
    }

    private void validateConfirmationAvailability(Booking booking, BookingStatus targetStatus) {
        if (targetStatus == BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.CONFIRMED) {
            boolean dateAlreadyBooked = bookingRepository.existsByPreferredDateAndStatus(
                    booking.getPreferredDate(), BookingStatus.CONFIRMED
            );
            if (dateAlreadyBooked) {
                throw new BadRequestException(
                        "Another booking is already confirmed for date: " + booking.getPreferredDate()
                );
            }
        }
    }

    private Booking findOrThrow(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", id));
    }

    private BookingResponse toResponse(Booking b) {
        return new BookingResponse(
                b.getId(),
                b.getReferenceCode(),
                b.getCustomerName(),
                b.getMobile(),
                b.getEmail(),
                b.getEventType(),
                b.getPreferredDate(),
                b.getGuests(),
                b.getSelectedPackage(),
                b.getBanquetPackage() != null ? b.getBanquetPackage().getId() : null,
                b.getRequirements(),
                b.getStatus(),
                b.getAdminNotes(),
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }
}

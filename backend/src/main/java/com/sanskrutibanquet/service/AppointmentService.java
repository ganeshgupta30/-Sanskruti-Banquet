package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.PagedResponse;
import com.sanskrutibanquet.dto.appointment.AppointmentCreateRequest;
import com.sanskrutibanquet.dto.appointment.AppointmentResponse;
import com.sanskrutibanquet.dto.appointment.AppointmentStatusUpdateRequest;
import com.sanskrutibanquet.dto.appointment.AppointmentUpdateRequest;
import com.sanskrutibanquet.entity.Appointment;
import com.sanskrutibanquet.entity.enums.AppointmentStatus;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.AppointmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;

    public AppointmentService(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional
    public AppointmentResponse createAppointment(AppointmentCreateRequest request) {
        Appointment appointment = new Appointment();
        appointment.setReferenceCode(ReferenceCodeGenerator.generate("SB-VS"));
        appointment.setVisitorName(request.visitorName().trim());
        appointment.setVisitorPhone(request.visitorPhone().trim());
        appointment.setVisitDate(request.visitDate());
        appointment.setVisitTime(request.visitTime());
        appointment.setVisitors(request.visitors());
        appointment.setMessage(request.message() != null ? request.message().trim() : null);
        appointment.setStatus(AppointmentStatus.PENDING);

        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional(readOnly = true)
    public PagedResponse<AppointmentResponse> getAllAppointments(AppointmentStatus status, Pageable pageable) {
        Page<Appointment> page = (status != null)
                ? appointmentRepository.findByStatus(status, pageable)
                : appointmentRepository.findAll(pageable);
        return PagedResponse.from(page.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public AppointmentResponse updateAppointment(Long id, AppointmentUpdateRequest request) {
        Appointment appointment = findOrThrow(id);

        if (request.visitDate() != null) {
            appointment.setVisitDate(request.visitDate());
        }
        if (request.visitTime() != null) {
            appointment.setVisitTime(request.visitTime());
        }
        if (request.visitors() != null) {
            appointment.setVisitors(request.visitors());
        }
        if (request.message() != null) {
            appointment.setMessage(request.message().trim());
        }
        if (request.status() != null) {
            appointment.setStatus(request.status());
        }
        if (request.adminNotes() != null) {
            appointment.setAdminNotes(request.adminNotes().trim());
        }

        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateAppointmentStatus(Long id, AppointmentStatusUpdateRequest request) {
        Appointment appointment = findOrThrow(id);
        appointment.setStatus(request.status());
        if (request.adminNotes() != null) {
            appointment.setAdminNotes(request.adminNotes().trim());
        }
        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public void deleteAppointment(Long id) {
        appointmentRepository.delete(findOrThrow(id));
    }

    private Appointment findOrThrow(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
    }

    private AppointmentResponse toResponse(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                a.getReferenceCode(),
                a.getVisitorName(),
                a.getVisitorPhone(),
                a.getVisitDate(),
                a.getVisitTime(),
                a.getVisitors(),
                a.getMessage(),
                a.getStatus(),
                a.getAdminNotes(),
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }
}

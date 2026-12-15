package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.PagedResponse;
import com.sanskrutibanquet.dto.contact.ContactCreateRequest;
import com.sanskrutibanquet.dto.contact.ContactResponse;
import com.sanskrutibanquet.dto.contact.ContactUpdateRequest;
import com.sanskrutibanquet.entity.ContactEnquiry;
import com.sanskrutibanquet.entity.enums.EnquiryStatus;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.ContactEnquiryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private final ContactEnquiryRepository contactRepository;

    public ContactService(ContactEnquiryRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    @Transactional
    public ContactResponse createContact(ContactCreateRequest request) {
        ContactEnquiry enquiry = new ContactEnquiry();
        enquiry.setName(request.name().trim());
        enquiry.setPhone(request.phone().trim());
        enquiry.setEmail(request.email() != null ? request.email().trim().toLowerCase() : null);
        enquiry.setSubject(request.subject().trim());
        enquiry.setMessage(request.message().trim());
        enquiry.setStatus(EnquiryStatus.NEW);

        return toResponse(contactRepository.save(enquiry));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ContactResponse> getAllContacts(EnquiryStatus status, Pageable pageable) {
        Page<ContactEnquiry> page = (status != null)
                ? contactRepository.findByStatus(status, pageable)
                : contactRepository.findAll(pageable);
        return PagedResponse.from(page.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public ContactResponse getContactById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public ContactResponse updateContact(Long id, ContactUpdateRequest request) {
        ContactEnquiry enquiry = findOrThrow(id);
        enquiry.setStatus(request.status());
        if (request.adminNotes() != null) {
            enquiry.setAdminNotes(request.adminNotes().trim());
        }
        return toResponse(contactRepository.save(enquiry));
    }

    @Transactional
    public void deleteContact(Long id) {
        contactRepository.delete(findOrThrow(id));
    }

    private ContactEnquiry findOrThrow(Long id) {
        return contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ContactEnquiry", id));
    }

    private ContactResponse toResponse(ContactEnquiry c) {
        return new ContactResponse(
                c.getId(),
                c.getName(),
                c.getPhone(),
                c.getEmail(),
                c.getSubject(),
                c.getMessage(),
                c.getStatus(),
                c.getAdminNotes(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}

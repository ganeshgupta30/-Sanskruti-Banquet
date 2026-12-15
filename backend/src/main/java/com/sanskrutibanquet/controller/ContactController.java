package com.sanskrutibanquet.controller;

import com.sanskrutibanquet.dto.ApiResponse;
import com.sanskrutibanquet.dto.PagedResponse;
import com.sanskrutibanquet.dto.contact.ContactCreateRequest;
import com.sanskrutibanquet.dto.contact.ContactResponse;
import com.sanskrutibanquet.dto.contact.ContactUpdateRequest;
import com.sanskrutibanquet.entity.enums.EnquiryStatus;
import com.sanskrutibanquet.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/contacts")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactResponse>> submit(@Valid @RequestBody ContactCreateRequest request) {
        ContactResponse created = contactService.createContact(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Enquiry submitted successfully", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<ContactResponse>>> list(
            @RequestParam(required = false) EnquiryStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok(contactService.getAllContacts(status, pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(contactService.getContactById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ContactResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody ContactUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Enquiry updated", contactService.updateContact(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> remove(@PathVariable Long id) {
        contactService.deleteContact(id);
        return ResponseEntity.ok(ApiResponse.ok("Enquiry deleted", null));
    }
}

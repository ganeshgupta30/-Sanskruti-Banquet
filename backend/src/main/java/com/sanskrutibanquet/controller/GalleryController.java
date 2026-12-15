package com.sanskrutibanquet.controller;

import com.sanskrutibanquet.dto.ApiResponse;
import com.sanskrutibanquet.dto.gallery.GalleryItemRequest;
import com.sanskrutibanquet.dto.gallery.GalleryItemResponse;
import com.sanskrutibanquet.service.GalleryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/gallery")
public class GalleryController {

    private final GalleryService galleryService;

    public GalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GalleryItemResponse>>> listPublic(
            @RequestParam(required = false) String category
    ) {
        return ResponseEntity.ok(ApiResponse.ok(galleryService.getPublicGallery(category)));
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<GalleryItemResponse>>> listAdmin() {
        return ResponseEntity.ok(ApiResponse.ok(galleryService.getAllGalleryAdmin()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GalleryItemResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(galleryService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<GalleryItemResponse>> create(@Valid @RequestBody GalleryItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Gallery item created", galleryService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GalleryItemResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody GalleryItemRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Gallery item updated", galleryService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        galleryService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Gallery item deleted", null));
    }
}

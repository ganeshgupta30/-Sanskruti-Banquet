package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.gallery.GalleryItemRequest;
import com.sanskrutibanquet.dto.gallery.GalleryItemResponse;
import com.sanskrutibanquet.entity.GalleryItem;
import com.sanskrutibanquet.exception.DuplicateResourceException;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.GalleryItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GalleryService {

    private final GalleryItemRepository galleryRepository;

    public GalleryService(GalleryItemRepository galleryRepository) {
        this.galleryRepository = galleryRepository;
    }

    @Transactional(readOnly = true)
    public List<GalleryItemResponse> getPublicGallery(String category) {
        List<GalleryItem> items = (category != null && !category.isBlank())
                ? galleryRepository.findByActiveTrueAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(category.trim())
                : galleryRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc();
        return items.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<GalleryItemResponse> getAllGalleryAdmin() {
        return galleryRepository.findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public GalleryItemResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public GalleryItemResponse create(GalleryItemRequest request) {
        String slug = request.slug().trim().toLowerCase();
        if (galleryRepository.existsBySlugIgnoreCase(slug)) {
            throw new DuplicateResourceException("Gallery item slug already exists: " + slug);
        }
        GalleryItem item = new GalleryItem();
        applyFields(item, slug, request);
        return toResponse(galleryRepository.save(item));
    }

    @Transactional
    public GalleryItemResponse update(Long id, GalleryItemRequest request) {
        GalleryItem item = findOrThrow(id);
        String slug = request.slug().trim().toLowerCase();
        if (!item.getSlug().equalsIgnoreCase(slug) && galleryRepository.existsBySlugIgnoreCase(slug)) {
            throw new DuplicateResourceException("Gallery item slug already exists: " + slug);
        }
        applyFields(item, slug, request);
        return toResponse(galleryRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        galleryRepository.delete(findOrThrow(id));
    }

    private void applyFields(GalleryItem item, String slug, GalleryItemRequest request) {
        item.setSlug(slug);
        item.setCategory(request.category().trim());
        item.setTitle(request.title().trim());
        item.setDescription(request.description().trim());
        item.setImagePath(request.imagePath().trim());
        if (request.displayOrder() != null) {
            item.setDisplayOrder(request.displayOrder());
        }
        if (request.active() != null) {
            item.setActive(request.active());
        }
    }

    private GalleryItem findOrThrow(Long id) {
        return galleryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("GalleryItem", id));
    }

    private GalleryItemResponse toResponse(GalleryItem g) {
        return new GalleryItemResponse(
                g.getId(),
                g.getSlug(),
                g.getCategory(),
                g.getTitle(),
                g.getDescription(),
                g.getImagePath(),
                g.getDisplayOrder(),
                g.isActive()
        );
    }
}

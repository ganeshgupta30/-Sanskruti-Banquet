package com.sanskrutibanquet.dto.gallery;

public record GalleryItemResponse(
        Long id,
        String slug,
        String category,
        String title,
        String description,
        String imagePath,
        int displayOrder,
        boolean active
) {
}

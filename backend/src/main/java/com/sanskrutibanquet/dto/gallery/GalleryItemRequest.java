package com.sanskrutibanquet.dto.gallery;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GalleryItemRequest(
        @NotBlank(message = "Slug is required")
        @Size(min = 2, max = 60)
        String slug,

        @NotBlank(message = "Category is required")
        @Size(min = 2, max = 60)
        String category,

        @NotBlank(message = "Title is required")
        @Size(min = 2, max = 140)
        String title,

        @NotBlank(message = "Description is required")
        @Size(min = 5, max = 600)
        String description,

        @NotBlank(message = "Image path is required")
        @Size(max = 255)
        String imagePath,

        @Min(0)
        Integer displayOrder,

        Boolean active
) {
}

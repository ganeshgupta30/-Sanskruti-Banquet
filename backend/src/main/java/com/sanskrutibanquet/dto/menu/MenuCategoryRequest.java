package com.sanskrutibanquet.dto.menu;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MenuCategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(min = 2, max = 80)
        String name,

        @Min(0)
        Integer displayOrder,

        Boolean active
) {
}

package com.sanskrutibanquet.dto.menu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MenuItemRequest(
        @NotNull(message = "Category ID is required")
        Long categoryId,

        @NotBlank(message = "Item name is required")
        @Size(min = 2, max = 120)
        String name,

        @NotBlank(message = "Item description is required")
        @Size(min = 3, max = 500)
        String description,

        @Size(max = 40)
        String tag,

        Boolean vegetarian,
        Boolean available
) {
}

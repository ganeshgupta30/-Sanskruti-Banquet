package com.sanskrutibanquet.dto.menu;

public record MenuItemResponse(
        Long id,
        Long categoryId,
        String categoryName,
        String name,
        String description,
        String tag,
        boolean vegetarian,
        boolean available
) {
}

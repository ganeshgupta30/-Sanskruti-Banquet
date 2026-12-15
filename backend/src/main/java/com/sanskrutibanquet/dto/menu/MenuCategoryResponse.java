package com.sanskrutibanquet.dto.menu;

import java.util.List;

public record MenuCategoryResponse(
        Long id,
        String name,
        int displayOrder,
        boolean active,
        List<MenuItemResponse> items
) {
}

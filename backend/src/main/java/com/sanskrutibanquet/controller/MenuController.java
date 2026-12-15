package com.sanskrutibanquet.controller;

import com.sanskrutibanquet.dto.ApiResponse;
import com.sanskrutibanquet.dto.menu.MenuCategoryRequest;
import com.sanskrutibanquet.dto.menu.MenuCategoryResponse;
import com.sanskrutibanquet.dto.menu.MenuItemRequest;
import com.sanskrutibanquet.dto.menu.MenuItemResponse;
import com.sanskrutibanquet.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MenuCategoryResponse>>> getPublicMenu() {
        return ResponseEntity.ok(ApiResponse.ok(menuService.getPublicMenu()));
    }

    @GetMapping("/admin/categories")
    public ResponseEntity<ApiResponse<List<MenuCategoryResponse>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.ok(menuService.getAllCategoriesAdmin()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<MenuCategoryResponse>> createCategory(
            @Valid @RequestBody MenuCategoryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Menu category created", menuService.createCategory(request)));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<MenuCategoryResponse>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody MenuCategoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Menu category updated", menuService.updateCategory(id, request)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        menuService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Menu category deleted", null));
    }

    @GetMapping("/categories/{categoryId}/items")
    public ResponseEntity<ApiResponse<List<MenuItemResponse>>> getItemsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(ApiResponse.ok(menuService.getItemsByCategory(categoryId)));
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<ApiResponse<MenuItemResponse>> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(menuService.getItemById(id)));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<MenuItemResponse>> createItem(@Valid @RequestBody MenuItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Menu item created", menuService.createItem(request)));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<ApiResponse<MenuItemResponse>> updateItem(
            @PathVariable Long id,
            @Valid @RequestBody MenuItemRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Menu item updated", menuService.updateItem(id, request)));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteItem(@PathVariable Long id) {
        menuService.deleteItem(id);
        return ResponseEntity.ok(ApiResponse.ok("Menu item deleted", null));
    }
}

package com.sanskrutibanquet.service;

import com.sanskrutibanquet.dto.menu.MenuCategoryRequest;
import com.sanskrutibanquet.dto.menu.MenuCategoryResponse;
import com.sanskrutibanquet.dto.menu.MenuItemRequest;
import com.sanskrutibanquet.dto.menu.MenuItemResponse;
import com.sanskrutibanquet.entity.MenuCategory;
import com.sanskrutibanquet.entity.MenuItem;
import com.sanskrutibanquet.exception.DuplicateResourceException;
import com.sanskrutibanquet.exception.ResourceNotFoundException;
import com.sanskrutibanquet.repository.MenuCategoryRepository;
import com.sanskrutibanquet.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MenuService {

    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository itemRepository;

    public MenuService(MenuCategoryRepository categoryRepository, MenuItemRepository itemRepository) {
        this.categoryRepository = categoryRepository;
        this.itemRepository = itemRepository;
    }

    @Transactional(readOnly = true)
    public List<MenuCategoryResponse> getPublicMenu() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(cat -> toCategoryResponse(cat, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MenuCategoryResponse> getAllCategoriesAdmin() {
        return categoryRepository.findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(cat -> toCategoryResponse(cat, false))
                .toList();
    }

    @Transactional
    public MenuCategoryResponse createCategory(MenuCategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Menu category already exists: " + name);
        }
        MenuCategory cat = new MenuCategory();
        cat.setName(name);
        cat.setDisplayOrder(request.displayOrder() != null ? request.displayOrder() : 0);
        cat.setActive(request.active() != null ? request.active() : true);
        return toCategoryResponse(categoryRepository.save(cat), false);
    }

    @Transactional
    public MenuCategoryResponse updateCategory(Long id, MenuCategoryRequest request) {
        MenuCategory cat = findCategoryOrThrow(id);
        String name = request.name().trim();
        if (!cat.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Menu category already exists: " + name);
        }
        cat.setName(name);
        if (request.displayOrder() != null) {
            cat.setDisplayOrder(request.displayOrder());
        }
        if (request.active() != null) {
            cat.setActive(request.active());
        }
        return toCategoryResponse(categoryRepository.save(cat), false);
    }

    @Transactional
    public void deleteCategory(Long id) {
        categoryRepository.delete(findCategoryOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<MenuItemResponse> getItemsByCategory(Long categoryId) {
        findCategoryOrThrow(categoryId);
        return itemRepository.findByCategoryIdOrderByIdAsc(categoryId)
                .stream()
                .map(this::toItemResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MenuItemResponse getItemById(Long id) {
        return toItemResponse(findItemOrThrow(id));
    }

    @Transactional
    public MenuItemResponse createItem(MenuItemRequest request) {
        MenuCategory category = findCategoryOrThrow(request.categoryId());
        MenuItem item = new MenuItem();
        applyItemFields(item, category, request);
        return toItemResponse(itemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse updateItem(Long id, MenuItemRequest request) {
        MenuItem item = findItemOrThrow(id);
        MenuCategory category = findCategoryOrThrow(request.categoryId());
        applyItemFields(item, category, request);
        return toItemResponse(itemRepository.save(item));
    }

    @Transactional
    public void deleteItem(Long id) {
        itemRepository.delete(findItemOrThrow(id));
    }

    private void applyItemFields(MenuItem item, MenuCategory category, MenuItemRequest request) {
        item.setCategory(category);
        item.setName(request.name().trim());
        item.setDescription(request.description().trim());
        item.setTag(request.tag() != null && !request.tag().isBlank() ? request.tag().trim() : "Chef Special");
        if (request.vegetarian() != null) {
            item.setVegetarian(request.vegetarian());
        }
        if (request.available() != null) {
            item.setAvailable(request.available());
        }
    }

    private MenuCategory findCategoryOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MenuCategory", id));
    }

    private MenuItem findItemOrThrow(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MenuItem", id));
    }

    private MenuCategoryResponse toCategoryResponse(MenuCategory cat, boolean onlyAvailable) {
        List<MenuItemResponse> items = cat.getItems().stream()
                .filter(item -> !onlyAvailable || item.isAvailable())
                .map(this::toItemResponse)
                .toList();

        return new MenuCategoryResponse(
                cat.getId(),
                cat.getName(),
                cat.getDisplayOrder(),
                cat.isActive(),
                items
        );
    }

    private MenuItemResponse toItemResponse(MenuItem item) {
        return new MenuItemResponse(
                item.getId(),
                item.getCategory().getId(),
                item.getCategory().getName(),
                item.getName(),
                item.getDescription(),
                item.getTag(),
                item.isVegetarian(),
                item.isAvailable()
        );
    }
}

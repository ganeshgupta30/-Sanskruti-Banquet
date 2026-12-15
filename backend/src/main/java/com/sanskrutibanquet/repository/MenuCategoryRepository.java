package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.MenuCategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
    @EntityGraph(attributePaths = "items")
    List<MenuCategory> findByActiveTrueOrderByDisplayOrderAscIdAsc();

    @EntityGraph(attributePaths = "items")
    List<MenuCategory> findAllByOrderByDisplayOrderAscIdAsc();

    boolean existsByNameIgnoreCase(String name);
}

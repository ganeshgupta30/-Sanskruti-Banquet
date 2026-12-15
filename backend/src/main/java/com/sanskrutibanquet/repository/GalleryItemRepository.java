package com.sanskrutibanquet.repository;

import com.sanskrutibanquet.entity.GalleryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GalleryItemRepository extends JpaRepository<GalleryItem, Long> {
    List<GalleryItem> findByActiveTrueOrderByDisplayOrderAscIdAsc();
    List<GalleryItem> findByActiveTrueAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(String category);
    List<GalleryItem> findAllByOrderByDisplayOrderAscIdAsc();
    boolean existsBySlugIgnoreCase(String slug);
}

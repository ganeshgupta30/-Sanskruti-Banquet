package com.sanskrutibanquet.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "banquet_packages")
public class BanquetPackage extends BaseEntity {

    @Column(nullable = false, unique = true, length = 120)
    private String name;

    @Column(name = "price_per_plate_label", nullable = false, length = 80)
    private String pricePerPlateLabel;

    @Column(name = "base_price_per_plate", precision = 10, scale = 2)
    private BigDecimal basePricePerPlate;

    @Column(name = "guests_range", nullable = false, length = 60)
    private String guestsRange;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "package_inclusions", joinColumns = @JoinColumn(name = "package_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "inclusion", nullable = false, length = 255)
    private List<String> inclusions = new ArrayList<>();

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPricePerPlateLabel() {
        return pricePerPlateLabel;
    }

    public void setPricePerPlateLabel(String pricePerPlateLabel) {
        this.pricePerPlateLabel = pricePerPlateLabel;
    }

    public BigDecimal getBasePricePerPlate() {
        return basePricePerPlate;
    }

    public void setBasePricePerPlate(BigDecimal basePricePerPlate) {
        this.basePricePerPlate = basePricePerPlate;
    }

    public String getGuestsRange() {
        return guestsRange;
    }

    public void setGuestsRange(String guestsRange) {
        this.guestsRange = guestsRange;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public List<String> getInclusions() {
        return inclusions;
    }

    public void setInclusions(List<String> inclusions) {
        this.inclusions = inclusions != null ? new ArrayList<>(inclusions) : new ArrayList<>();
    }
}

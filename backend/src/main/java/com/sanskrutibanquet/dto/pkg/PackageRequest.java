package com.sanskrutibanquet.dto.pkg;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record PackageRequest(
        @NotBlank(message = "Package name is required")
        @Size(min = 2, max = 120)
        String name,

        @NotBlank(message = "Price per plate label is required")
        @Size(max = 80)
        String pricePerPlateLabel,

        @DecimalMin(value = "0.0", inclusive = false, message = "Base price must be positive")
        BigDecimal basePricePerPlate,

        @NotBlank(message = "Guest range is required")
        @Size(max = 60)
        String guestsRange,

        Boolean featured,
        Boolean active,

        @Min(0)
        Integer displayOrder,

        @NotEmpty(message = "At least one inclusion is required")
        List<@NotBlank @Size(max = 255) String> inclusions
) {
}

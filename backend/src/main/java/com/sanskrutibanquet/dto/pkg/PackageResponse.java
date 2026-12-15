package com.sanskrutibanquet.dto.pkg;

import java.math.BigDecimal;
import java.util.List;

public record PackageResponse(
        Long id,
        String name,
        String pricePerPlateLabel,
        BigDecimal basePricePerPlate,
        String guestsRange,
        boolean featured,
        boolean active,
        int displayOrder,
        List<String> inclusions
) {
}

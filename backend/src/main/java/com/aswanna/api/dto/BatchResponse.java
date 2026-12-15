package com.aswanna.api.dto;

import com.aswanna.api.entity.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BatchResponse(
    Long id, String cropName, String variety, QualityGrade qualityGrade, Double estimatedYieldKg,
    Double availableKg, BigDecimal pricePerKg, LocalDate expectedHarvestDate,
    String districtHub, BatchStatus status, Long farmerId
) {
    public static BatchResponse from(HarvestBatch batch) {
        return new BatchResponse(batch.getId(), batch.getCropName(), batch.getVariety(),
                batch.getQualityGrade(), batch.getEstimatedYieldKg(), batch.getAvailableKg(),
                batch.getPricePerKg(), batch.getExpectedHarvestDate(), batch.getDistrictHub(),
                batch.getStatus(), batch.getFarmer().getId());
    }
}

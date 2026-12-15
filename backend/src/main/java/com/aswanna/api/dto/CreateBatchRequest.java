package com.aswanna.api.dto;

import com.aswanna.api.entity.QualityGrade;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateBatchRequest(
    @NotBlank @Size(max = 255) String cropName,
    @NotBlank @Size(max = 255) String variety,
    @NotNull QualityGrade qualityGrade,
    @NotNull @Positive @Digits(integer = 9, fraction = 3) Double estimatedYieldKg,
    @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal pricePerKg,
    @NotNull @Future LocalDate expectedHarvestDate,
    @NotBlank @Size(max = 255) String districtHub,
    @NotNull @Positive Long farmerId
) {
}

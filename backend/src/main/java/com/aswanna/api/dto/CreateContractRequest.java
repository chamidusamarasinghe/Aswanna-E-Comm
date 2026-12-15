package com.aswanna.api.dto;

import jakarta.validation.constraints.*;

public record CreateContractRequest(
    @NotNull @Positive Long batchId,
    @NotNull @Positive Long buyerId,
    @NotNull @Positive @Digits(integer = 9, fraction = 3) Double contractedKg
) {
}

package com.aswanna.api.dto;

import com.aswanna.api.entity.ContractStatus;
import jakarta.validation.constraints.NotNull;

public record ContractStatusRequest(
    @NotNull ContractStatus contractStatus
) {
}

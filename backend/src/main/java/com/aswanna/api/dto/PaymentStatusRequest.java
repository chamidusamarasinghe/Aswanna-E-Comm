package com.aswanna.api.dto;

import com.aswanna.api.entity.PaymentStatus;
import jakarta.validation.constraints.NotNull;

public record PaymentStatusRequest(
    @NotNull PaymentStatus paymentStatus
) {
}

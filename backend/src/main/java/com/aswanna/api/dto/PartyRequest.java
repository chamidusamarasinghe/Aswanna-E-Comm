package com.aswanna.api.dto;

import com.aswanna.api.entity.PartyRole;
import jakarta.validation.constraints.*;

public record PartyRequest(
    @NotBlank @Size(max = 255) String name,
    @NotBlank @Email @Size(max = 255) String email,
    @Size(max = 255) String phone,
    @NotNull PartyRole role,
    @NotBlank @Size(max = 255) String districtHub
) {
}

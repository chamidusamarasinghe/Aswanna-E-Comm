package com.aswanna.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Edit profile. Email and role cannot be changed. */
public record UpdatePartyRequest(
    @NotBlank @Size(max = 255) String name,
    @Size(max = 255) String phone,
    @NotBlank @Size(max = 255) String districtHub
) {
}

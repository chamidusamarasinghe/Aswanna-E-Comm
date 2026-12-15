package com.aswanna.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
    @NotBlank @Email String email,
    @NotBlank @Size(min = 6, max = 72, message = "must be 6 to 72 characters") String password
) {
}

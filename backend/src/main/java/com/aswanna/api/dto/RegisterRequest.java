package com.aswanna.api.dto;

import com.aswanna.api.entity.PartyRole;
import jakarta.validation.constraints.*;

/** Sign-up from the app: the party's details plus a password. */
public record RegisterRequest(
    @NotBlank @Size(max = 255) String name,
    @NotBlank @Email @Size(max = 255) String email,
    @Size(max = 255) String phone,
    @NotNull PartyRole role,
    @NotBlank @Size(max = 255) String districtHub,
    @NotBlank @Size(min = 6, max = 72, message = "must be 6 to 72 characters") String password
) {
    public PartyRequest toPartyRequest() {
        return new PartyRequest(name, email, phone, role, districtHub);
    }
}

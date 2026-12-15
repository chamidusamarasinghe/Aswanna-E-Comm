package com.aswanna.api.dto;

/** Returned by register and login: send the token as "Authorization: Bearer <token>". */
public record AuthResponse(String token, PartyResponse party) {
}

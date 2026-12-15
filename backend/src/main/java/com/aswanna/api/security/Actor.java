package com.aswanna.api.security;

import com.aswanna.api.entity.PartyRole;

/** The logged-in party making the current request (read from the JWT). */
public record Actor(Long partyId, PartyRole role) {
}

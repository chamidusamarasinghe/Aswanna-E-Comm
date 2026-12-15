package com.aswanna.api.dto;

import com.aswanna.api.entity.*;

/**
 * averageRating is the mean of the 1-5 stars buyers gave on delivered contracts
 * (null when the party has no ratings); ratingCount is how many ratings there are.
 */
public record PartyResponse(
    Long id, String name, String email, String phone, PartyRole role, String districtHub,
    Double averageRating, long ratingCount
) {
    public static PartyResponse from(CommercialParty party) {
        return from(party, null, 0);
    }

    public static PartyResponse from(CommercialParty party, Double averageRating, long ratingCount) {
        Double rounded = averageRating == null ? null : Math.round(averageRating * 10) / 10.0;
        return new PartyResponse(party.getId(), party.getName(), party.getEmail(),
                party.getPhone(), party.getRole(), party.getDistrictHub(), rounded, ratingCount);
    }
}

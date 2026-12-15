package com.aswanna.api.service;

import com.aswanna.api.dto.*;
import com.aswanna.api.entity.*;
import com.aswanna.api.exception.BadRequestException;
import com.aswanna.api.exception.ResourceNotFoundException;
import com.aswanna.api.exception.UnauthorizedException;
import com.aswanna.api.repository.CommercialPartyRepository;
import com.aswanna.api.repository.ForwardContractRepository;
import com.aswanna.api.security.RequestActor;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommercialPartyService {
    private final CommercialPartyRepository parties;
    private final ForwardContractRepository contracts;
    private final PasswordEncoder passwordEncoder;

    /** POST /parties (API key, Postman, scripts): no password; the first login sets one. */
    @Transactional
    public PartyResponse register(PartyRequest request) {
        return toResponse(create(request, null));
    }

    /** POST /auth/register (the app): same as above, with a password. */
    @Transactional
    public CommercialParty registerWithPassword(RegisterRequest request) {
        return create(request.toPartyRequest(), passwordEncoder.encode(request.password()));
    }

    /**
     * Checks email + password. An older account that has no password yet takes the
     * password typed at its first login (see README).
     */
    @Transactional
    public CommercialParty login(LoginRequest request) {
        CommercialParty party = parties.findByEmail(normalise(request.email()))
                .orElseThrow(() -> new UnauthorizedException("Wrong email or password."));
        if (party.getPasswordHash() == null) {
            party.setPasswordHash(passwordEncoder.encode(request.password()));
            return party;
        }
        if (!passwordEncoder.matches(request.password(), party.getPasswordHash())) {
            throw new UnauthorizedException("Wrong email or password.");
        }
        return party;
    }

    @Transactional
    public PartyResponse update(Long id, UpdatePartyRequest request) {
        CommercialParty party = findParty(id);
        RequestActor.requireOwner(id, "You can only edit your own profile.");
        party.setName(request.name().trim());
        party.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        party.setDistrictHub(request.districtHub().trim());
        return toResponse(party);
    }

    @Transactional
    public void changePassword(Long id, ChangePasswordRequest request) {
        CommercialParty party = findParty(id);
        RequestActor.requireOwner(id, "You can only change your own password.");
        if (party.getPasswordHash() != null
                && !passwordEncoder.matches(request.currentPassword(), party.getPasswordHash())) {
            throw new BadRequestException("The current password is wrong.");
        }
        party.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    public List<PartyResponse> list(PartyRole role) {
        List<CommercialParty> result = role == null ? parties.findAll() : parties.findByRole(role);
        return result.stream().map(this::toResponse).toList();
    }

    public PartyResponse get(Long id) {
        return toResponse(findParty(id));
    }

    public CommercialParty requireRole(Long id, PartyRole role) {
        CommercialParty party = findParty(id);
        if (party.getRole() != role) {
            throw new BadRequestException("Party " + id + " must have role " + role + ".");
        }
        return party;
    }

    public CommercialParty findParty(Long id) {
        return parties.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Party " + id + " was not found."));
    }

    /** Adds the farmer's rating summary; buyers are not rated. */
    public PartyResponse toResponse(CommercialParty party) {
        if (party.getRole() != PartyRole.FARMER) {
            return PartyResponse.from(party);
        }
        ForwardContractRepository.RatingSummary summary = contracts.ratingSummary(party.getId());
        long count = summary == null || summary.getCount() == null ? 0 : summary.getCount();
        return PartyResponse.from(party, count == 0 ? null : summary.getAverage(), count);
    }

    private CommercialParty create(PartyRequest request, String passwordHash) {
        String email = normalise(request.email());
        if (parties.existsByEmail(email)) {
            throw new BadRequestException("Email is already registered.");
        }
        CommercialParty party = new CommercialParty();
        party.setName(request.name().trim());
        party.setEmail(email);
        party.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        party.setRole(request.role());
        party.setDistrictHub(request.districtHub().trim());
        party.setPasswordHash(passwordHash);
        try {
            return parties.saveAndFlush(party);
        } catch (DataIntegrityViolationException exception) {
            throw new BadRequestException("Email is already registered.");
        }
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

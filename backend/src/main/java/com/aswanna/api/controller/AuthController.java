package com.aswanna.api.controller;

import com.aswanna.api.dto.AuthResponse;
import com.aswanna.api.dto.LoginRequest;
import com.aswanna.api.dto.RegisterRequest;
import com.aswanna.api.entity.CommercialParty;
import com.aswanna.api.security.JwtService;
import com.aswanna.api.service.CommercialPartyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Sign-up and login for the app. No API key is needed here. */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final CommercialPartyService parties;
    private final JwtService jwt;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return withToken(parties.registerWithPassword(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return withToken(parties.login(request));
    }

    private AuthResponse withToken(CommercialParty party) {
        return new AuthResponse(jwt.createToken(party), parties.toResponse(party));
    }
}

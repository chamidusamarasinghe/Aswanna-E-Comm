package com.aswanna.api.security;

import com.aswanna.api.entity.CommercialParty;
import com.aswanna.api.entity.PartyRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/** Creates and checks the login tokens (JWT) the mobile app sends as "Authorization: Bearer ...". */
@Component
public class JwtService {
    private final SecretKey key;
    private final Duration lifetime;

    public JwtService(@Value("${app.jwt-secret}") String secret, @Value("${app.jwt-days:7}") long days) {
        if (secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("app.jwt-secret must be at least 32 characters.");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.lifetime = Duration.ofDays(days);
    }

    public String createToken(CommercialParty party) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(party.getId()))
                .claim("role", party.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(lifetime)))
                .signWith(key)
                .compact();
    }

    /** Returns the actor in the token, or null if the token is missing, invalid or expired. */
    public Actor readToken(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return new Actor(Long.valueOf(claims.getSubject()), PartyRole.valueOf(claims.get("role", String.class)));
        } catch (JwtException | IllegalArgumentException exception) {
            return null;
        }
    }
}

package com.aswanna.api.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Set;

/**
 * Checks who is calling.
 *
 * - "Authorization: Bearer <token>" (from POST /auth/login) identifies the logged-in party.
 * - "X-API-KEY" still works for Postman and scripts, without ownership checks.
 * - POST, PUT, PATCH and DELETE need one of the two, except /auth/register and /auth/login.
 * - GET requests are open; a few (such as notifications) check the token themselves.
 */
@Component
public class ApiKeyAuthFilter extends OncePerRequestFilter {
    private static final Set<String> WRITE_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");
    private final String apiKey;
    private final JwtService jwt;

    public ApiKeyAuthFilter(@Value("${app.api-key}") String apiKey, JwtService jwt) {
        if (apiKey.isBlank()) {
            throw new IllegalArgumentException("app.api-key must be configured.");
        }
        this.apiKey = apiKey;
        this.jwt = jwt;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        boolean usesApiKey = apiKey.equals(request.getHeader("X-API-KEY"));

        Actor actor = null;
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            actor = jwt.readToken(header.substring(7).trim());
            if (actor == null) {
                reject(response, "Your login has expired. Please log in again.");
                return;
            }
        }

        boolean isWrite = WRITE_METHODS.contains(request.getMethod());
        boolean isAuthEndpoint = request.getRequestURI().startsWith("/api/v1/auth/");
        if (isWrite && !isAuthEndpoint && !usesApiKey && actor == null) {
            reject(response, "Missing or invalid API key.");
            return;
        }

        RequestActor.set(actor, usesApiKey && actor == null);
        try {
            chain.doFilter(request, response);
        } finally {
            RequestActor.clear();
        }
    }

    private void reject(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}

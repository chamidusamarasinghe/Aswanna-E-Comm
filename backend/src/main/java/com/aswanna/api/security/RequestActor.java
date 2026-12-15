package com.aswanna.api.security;

import com.aswanna.api.exception.ForbiddenException;
import com.aswanna.api.exception.UnauthorizedException;

/**
 * Who is making the current request. The auth filter fills it in and clears it afterwards.
 *
 * - A request with a valid JWT has an Actor, and services check that it owns what it changes.
 * - A request authorised only by X-API-KEY (Postman, scripts, admin) has no Actor and skips the
 *   ownership checks, as before.
 */
public final class RequestActor {
    private static final ThreadLocal<Actor> CURRENT = new ThreadLocal<>();
    private static final ThreadLocal<Boolean> API_KEY = ThreadLocal.withInitial(() -> false);

    private RequestActor() {
    }

    /** Used by the auth filter (and by tests). */
    public static void set(Actor actor, boolean apiKey) {
        CURRENT.set(actor);
        API_KEY.set(apiKey);
    }

    public static void clear() {
        CURRENT.remove();
        API_KEY.remove();
    }

    /** The logged-in party, or null when there is none. */
    public static Actor get() {
        return CURRENT.get();
    }

    /**
     * Passes when the request used the API key, or when the logged-in party is the given owner.
     * Fails with 403 for another party and 401 when nobody is logged in.
     */
    public static void requireOwner(Long ownerId, String message) {
        if (API_KEY.get()) {
            return;
        }
        Actor actor = CURRENT.get();
        if (actor == null) {
            throw new UnauthorizedException("Please log in.");
        }
        if (!actor.partyId().equals(ownerId)) {
            throw new ForbiddenException(message);
        }
    }

    /** Like requireOwner, but any one of several parties may do it. */
    public static void requireOneOf(Long firstId, Long secondId, String message) {
        if (API_KEY.get()) {
            return;
        }
        Actor actor = CURRENT.get();
        if (actor == null) {
            throw new UnauthorizedException("Please log in.");
        }
        if (!actor.partyId().equals(firstId) && !actor.partyId().equals(secondId)) {
            throw new ForbiddenException(message);
        }
    }
}

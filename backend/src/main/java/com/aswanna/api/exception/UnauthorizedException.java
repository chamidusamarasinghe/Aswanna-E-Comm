package com.aswanna.api.exception;

/** 401: not logged in, or wrong email/password. */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}

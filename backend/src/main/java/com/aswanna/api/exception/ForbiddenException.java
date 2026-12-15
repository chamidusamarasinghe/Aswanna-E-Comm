package com.aswanna.api.exception;

/** 403: logged in, but this is not your batch / contract / account. */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}

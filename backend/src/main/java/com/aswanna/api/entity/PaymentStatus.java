package com.aswanna.api.entity;

/**
 * Escrow state of a contract's advance deposit.
 * DEPOSIT_PENDING -> DEPOSIT_PAID (buyer pays) -> RELEASED (on delivery) or REFUNDED (on cancellation).
 */
public enum PaymentStatus {
    DEPOSIT_PENDING, DEPOSIT_PAID, RELEASED, REFUNDED
}
